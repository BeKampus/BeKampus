"""Create sign-in accounts for the seeded local BeKampus stack."""

import argparse
import http.client
import json
import os
import re
import subprocess
from pathlib import Path
from urllib.parse import urlsplit
from uuid import UUID


ROOT = Path(__file__).resolve().parents[1]
ACCOUNTS = {
    "admin": ("dev-admin@example.test", "Demo Admin"),
    "owner": ("dev-owner@example.test", "Demo Owner"),
    "student": ("bekampus-dev-student@unal.edu.co", "Demo Student"),
    "visitor": ("dev-visitor@example.test", "Demo Visitor"),
}
PASSWORD = "bekampus-local-123"


def run(command, sql=None):
    return subprocess.run(
        command, cwd=ROOT, input=sql, capture_output=True, text=True, check=True, timeout=30
    ).stdout.strip()


def local_port(url):
    parts = urlsplit(url)
    if (
        parts.scheme != "http"
        or parts.hostname not in {"127.0.0.1", "localhost", "::1"}
        or parts.username is not None
        or parts.password is not None
        or parts.path not in {"", "/"}
        or parts.query or parts.fragment or not parts.port
    ):
        raise ValueError("Use a loopback HTTP URL with an explicit port.")
    return parts.port


def upsert_account(host, port, key, email, name, user_id):
    path = "/auth/v1/admin/users"
    method = "POST"
    if user_id:
        method = "PUT"
        path += f"/{UUID(user_id)}"

    connection = http.client.HTTPConnection(host, port, timeout=15)
    try:
        connection.request(method, path, json.dumps({
            "email": email,
            "password": PASSWORD,
            "email_confirm": True,
            "user_metadata": {"full_name": name},
        }), {
            "Authorization": f"Bearer {key}",
            "apikey": key,
            "Content-Type": "application/json",
        })
        response = connection.getresponse()
        if response.status not in {200, 201}:
            raise ValueError(f"Local Auth returned HTTP {response.status} for {email}.")
        return UUID(json.load(response)["id"])
    finally:
        connection.close()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--url", help="Local API URL, which must match this project's stack")
    args = parser.parse_args()

    expected_port = local_port(args.url) if args.url else None
    config = (ROOT / "supabase/config.toml").read_text()
    project = re.search(r'^project_id\s*=\s*"([A-Za-z0-9_-]+)"', config, re.MULTILINE)
    if not project:
        raise ValueError("The local Supabase project ID is missing.")

    socket = os.environ.get("DOCKER_HOST") or run([
        "docker", "context", "inspect", "--format", "{{.Endpoints.docker.Host}}",
    ])
    if not socket.startswith("unix:///"):
        raise ValueError("This script requires a local Docker Unix socket.")

    status = json.loads(run(["pnpm", "exec", "supabase", "status", "--output", "json"]))
    api_url = status["API_URL"]
    port = local_port(api_url)
    if expected_port is not None and port != expected_port:
        raise ValueError("The running project's API port does not match the requested port.")
    api_host = urlsplit(api_url).hostname
    if api_host == "localhost":
        api_host = "127.0.0.1"
    key = status["SERVICE_ROLE_KEY"]
    psql = [
        "docker", "--host", socket, "exec", "-i", "supabase_db_" + project.group(1),
        "psql", "-XqAt", "-U", "postgres", "-d", "postgres", "-v", "ON_ERROR_STOP=1",
    ]
    community = run(psql, "select id from public.communities where slug = 'demo-colectivo-campus';")
    if not community:
        raise ValueError("The demo community is missing. Apply the local seed first.")

    users = {}
    for role, (email, name) in ACCOUNTS.items():
        existing = run(psql, f"select id from auth.users where email = '{email}';")
        users[role] = upsert_account(api_host, port, key, email, name, existing)

    run(psql, f"""
        begin;
        insert into public.platform_admins (user_id) values ('{users['admin']}')
        on conflict do nothing;
        insert into public.community_memberships (community_id, user_id, role)
        values ({int(community)}, '{users['owner']}', 'owner')
        on conflict (community_id, user_id) do update set role = excluded.role
        where community_memberships.role is distinct from excluded.role;
        commit;
    """)
    for role, (email, _) in ACCOUNTS.items():
        print(f"{role}: {email}")
    print(f"Local password for every account: {PASSWORD}")


if __name__ == "__main__":
    os.environ["SUPABASE_TELEMETRY_DISABLED"] = "1"
    try:
        main()
    except subprocess.CalledProcessError as error:
        raise SystemExit(f"{error.cmd[0]} failed. Check that the seeded local stack is running.") from None
    except (OSError, ValueError, KeyError, subprocess.TimeoutExpired, http.client.HTTPException) as error:
        raise SystemExit(str(error)) from None
