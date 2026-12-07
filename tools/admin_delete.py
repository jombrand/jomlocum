#!/usr/bin/env python3
"""Delete old group messages as YOUR admin account (bots can't delete posts older than 48 h).

Run on your own computer, once:
    pip install telethon
    python3 admin_delete.py delete_ids.txt

- delete_ids.txt: one message id per line (from the JomLocum backfill plan; ids only, no content).
- You'll be asked for an API id + hash (create once at https://my.telegram.org → API development tools),
  then your phone number and the login code Telegram sends you. Nothing is sent anywhere except Telegram.
- Afterwards delete the file jomlocum_admin.session (it is a login for your account).
"""
import getpass, sys, time
from telethon.sync import TelegramClient
from telethon.errors import FloodWaitError

GROUP = "malaysiadental"

def main() -> None:
    ids = [int(x) for x in open(sys.argv[1] if len(sys.argv) > 1 else "delete_ids.txt").read().split() if x.strip().isdigit()]
    print(f"{len(ids)} messages to delete from @{GROUP}")
    if input("Type DELETE to continue: ").strip() != "DELETE":
        return
    api_id = int(input("API id: ").strip())
    api_hash = getpass.getpass("API hash (hidden): ").strip()
    done = 0
    with TelegramClient("jomlocum_admin", api_id, api_hash) as client:
        group = client.get_entity(GROUP)
        for i in range(0, len(ids), 100):
            chunk = ids[i:i + 100]
            while True:
                try:
                    client.delete_messages(group, chunk, revoke=True)
                    break
                except FloodWaitError as e:
                    print(f"Telegram asks to wait {e.seconds}s…"); time.sleep(e.seconds + 1)
            done += len(chunk)
            print(f"deleted {done}/{len(ids)}")
    print("Done. Now delete the file jomlocum_admin.session")

if __name__ == "__main__":
    main()
