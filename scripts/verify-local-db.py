"""Re-run the seed and test capacity with real concurrent local connections."""
import os
import re
import subprocess
import time
from pathlib import Path
from uuid import uuid4

ROOT = Path(__file__).resolve().parents[1]
PROJECT_ID = re.search(
    r'^project_id\s*=\s*"([A-Za-z0-9_-]+)"', (ROOT / "supabase/config.toml").read_text(), re.MULTILINE
).group(1)
CONTAINER = os.environ.get("BEKAMPUS_DB_CONTAINER", "supabase_db_" + PROJECT_ID)
PSQL = [
    "docker", "exec", "-i", CONTAINER, "psql", "-X", "-qAt",
    "-U", "postgres", "-d", "postgres", "-v", "ON_ERROR_STOP=1",
]


def run(sql, *, check=True):
    return subprocess.run(PSQL, input=sql, text=True, capture_output=True, check=check, timeout=20)


def require(condition, description):
    if not condition:
        raise RuntimeError(description)


def snapshot():
    names = ("institutions", "campuses", "institution_email_domains", "topics",
             "communities", "community_campuses", "community_topics", "events",
             "event_topics", "event_audience_institutions")
    return run("select " + ", ".join(
        f"(select count(*) from public.{name})" for name in names
    ) + ";").stdout.strip()


def verify_seed():
    before = snapshot()
    require(before == "1|9|1|5|4|5|6|14|14|1", f"Unexpected clean seed counts: {before}")
    run((ROOT / "supabase/seed.sql").read_text())
    require(before == snapshot(), "Reapplying the seed changed the row counts")
    print("Seed repeat: same counts across 10 tables", flush=True)


def verify_capacity():
    users = (uuid4(), uuid4())
    label = f"verify-capacity-{uuid4().hex[:12]}"
    event = None
    first = second = None
    try:
        run("insert into auth.users (id,email) values " + ", ".join(
            f"('{user}','{user}@example.test')" for user in users
        ) + ";")
        event = int(run(f"""
            insert into public.events (community_id,title,starts_at,format,status,attendance_mode,capacity)
            select id, '{label}', now()+interval '1 day','online','published','in_app',1
            from public.communities where slug='demo-colectivo-campus' returning id;
        """).stdout.strip())
        first = subprocess.Popen(PSQL, stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
        first.stdin.write(f"""begin;
            set local role authenticated;
            set local request.jwt.claim.sub = '{users[0]}';
            select (public.register_for_event({event})).status;
        """)
        first.stdin.flush()
        require(first.stdout.readline().strip() == "registered", "First reservation did not succeed")

        second = subprocess.Popen(PSQL, stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
        second.stdin.write(f"""set application_name = '{label}';
            set role authenticated;
            set request.jwt.claim.sub = '{users[1]}';
            select public.register_for_event({event});
        """)
        second.stdin.flush()
        deadline = time.monotonic() + 8
        while time.monotonic() < deadline:
            waiting = run(f"""select exists (select 1 from pg_stat_activity
                where application_name='{label}' and wait_event_type='Lock');""").stdout.strip()
            if waiting == "t":
                break
            time.sleep(0.1)
        else:
            raise RuntimeError("Second connection did not wait for the first transaction")

        first.communicate(input="commit;\n", timeout=10)
        require(first.returncode == 0, "First transaction failed")
        _, error = second.communicate(timeout=10)
        require(second.returncode != 0 and "event_full" in error, "Second transaction did not report event_full")
        require(run(f"select count(*) from public.registrations where event_id={event} and status='registered';").stdout.strip() == "1",
                "Expected one committed confirmation")
        print("Capacity race: second connection waited, got event_full, and only one booking was committed", flush=True)
    finally:
        for client in (first, second):
            if client is not None and client.poll() is None:
                client.kill()
                client.wait(timeout=5)
        if event is not None:
            run(f"delete from public.events where id={event};")
        run(f"delete from auth.users where id in ('{users[0]}','{users[1]}');")


if __name__ == "__main__":
    verify_seed()
    verify_capacity()
