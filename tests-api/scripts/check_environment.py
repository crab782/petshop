import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from config.settings import BASE_URL, TEST_TIMEOUT
import requests

def main():
    try:
        resp = requests.get(BASE_URL, timeout=TEST_TIMEOUT)
        print(f"BASE_URL reachable: {BASE_URL} status={resp.status_code}")
    except Exception as e:
        print(f"BASE_URL not reachable: {BASE_URL} error={e}")
        sys.exit(1)

if __name__ == "__main__":
    main()
