"""
Safe Vapi assistant updater.
Always fetches the current config first, merges changes, then patches.
Never overwrites fields you didn't explicitly change.

ALL assistant/tool updates MUST go through this script. Never use raw API calls.

Usage:
    python3.11 update_assistant.py                            # Show current config
    python3.11 update_assistant.py --prompt FILE              # Update system prompt from file
    python3.11 update_assistant.py --server-url URL           # Update ngrok/server URL on all tools
    python3.11 update_assistant.py --show-tools               # Show tool names and messages
    python3.11 update_assistant.py --set-tool-ids ID1,ID2,..  # Set standalone tool IDs
    python3.11 update_assistant.py --upload-file FILE         # Upload file + attach as knowledge base
"""

import argparse
import json
import sys

import requests

from app.config import settings

VAPI_KEY = settings.vapi_api_key
ASSISTANT_ID = "3ad82b6d-92b7-4fd4-8934-3344cb7ed52c"
API_BASE = "https://api.vapi.ai"
HEADERS = {
    "Authorization": f"Bearer {VAPI_KEY}",
    "Content-Type": "application/json",
}


def get_assistant():
    """Fetch the full current assistant config from Vapi."""
    resp = requests.get(f"{API_BASE}/assistant/{ASSISTANT_ID}", headers=HEADERS)
    resp.raise_for_status()
    return resp.json()


def patch_assistant(payload: dict):
    """PATCH only the provided fields. Vapi merges at top level."""
    resp = requests.patch(
        f"{API_BASE}/assistant/{ASSISTANT_ID}",
        headers=HEADERS,
        json=payload,
    )
    resp.raise_for_status()
    return resp.json()


def update_system_prompt(prompt_file: str):
    """Update ONLY the system prompt, preserving all other model settings and tools."""
    with open(prompt_file) as f:
        new_prompt = f.read()

    assistant = get_assistant()
    model = assistant["model"]

    # Only change the messages content, keep everything else
    model["messages"] = [{"role": "system", "content": new_prompt}]

    result = patch_assistant({"model": model})
    print(f"System prompt updated ({len(new_prompt)} chars)")
    print(f"Tools preserved: {len(result['model'].get('toolIds', []))} standalone tools")


def get_tool(tool_id: str):
    """Fetch a standalone tool by ID."""
    resp = requests.get(f"{API_BASE}/tool/{tool_id}", headers=HEADERS)
    resp.raise_for_status()
    return resp.json()


def patch_tool(tool_id: str, payload: dict):
    """PATCH a standalone tool by ID."""
    resp = requests.patch(f"{API_BASE}/tool/{tool_id}", headers=HEADERS, json=payload)
    resp.raise_for_status()
    return resp.json()


def get_standalone_tools(assistant: dict):
    """Fetch all standalone tools referenced by the assistant's model.toolIds."""
    tool_ids = assistant.get("model", {}).get("toolIds", [])
    tools = []
    for tid in tool_ids:
        tools.append(get_tool(tid))
    return tools


def update_server_url(new_url: str):
    """Update the server URL on the assistant AND all standalone tool server URLs."""
    assistant = get_assistant()

    # Update each standalone tool's server URL
    tool_ids = assistant.get("model", {}).get("toolIds", [])
    updated = 0
    for tid in tool_ids:
        tool = get_tool(tid)
        name = tool.get("function", {}).get("name", tid)
        patch_tool(tid, {"server": {"url": new_url}})
        print(f"  Updated tool: {name}")
        updated += 1

    # Update assistant-level serverUrl
    patch_assistant({"serverUrl": new_url})
    print(f"\nServer URL updated to: {new_url}")
    print(f"Updated on {updated} standalone tools + assistant serverUrl")


def show_config():
    """Print a summary of the current assistant config."""
    assistant = get_assistant()
    print(f"Name: {assistant['name']}")
    print(f"ID: {assistant['id']}")
    print(f"Server URL: {assistant.get('serverUrl', 'not set')}")
    print(f"Voice: {assistant.get('voice', {}).get('provider', '?')} / {assistant.get('voice', {}).get('voiceId', '?')}")
    print(f"Transcriber: {assistant.get('transcriber', {}).get('provider', '?')} / {assistant.get('transcriber', {}).get('model', '?')}")
    model = assistant.get("model", {})
    print(f"Model: {model.get('provider', '?')} / {model.get('model', '?')} (temp={model.get('temperature', '?')})")
    prompt = model.get("messages", [{}])[0].get("content", "")
    print(f"Prompt: {len(prompt)} chars")

    # Show knowledge base
    kb_id = model.get("knowledgeBaseId")
    if kb_id:
        print(f"Knowledge Base: {kb_id}")
    else:
        print("Knowledge Base: none")

    # Show standalone tools (referenced by toolIds)
    tool_ids = model.get("toolIds", [])
    print(f"Standalone Tools: {len(tool_ids)}")
    for tid in tool_ids:
        try:
            tool = get_tool(tid)
            name = tool["function"]["name"]
            server_url = tool.get("server", {}).get("url", "no server")
            msgs = tool.get("messages", [])
            start = next((m["content"] for m in msgs if m["type"] == "request-start"), "default")
            label = f"(start: '{start[:40]}')" if start else "(silent)"
            print(f"  - {name} {label}")
        except Exception:
            print(f"  - {tid} (failed to fetch)")

    # Show any non-standard top-level settings
    skip = {"id", "orgId", "createdAt", "updatedAt", "name", "model", "voice",
            "transcriber", "serverUrl", "firstMessage", "firstMessageMode", "isServerUrlSecretSet"}
    extras = {k: v for k, v in assistant.items() if k not in skip and v}
    if extras:
        print(f"Other settings: {json.dumps(extras, indent=2)[:500]}")


def set_tool_ids(tool_ids_csv: str):
    """Replace model.toolIds with the given comma-separated IDs, removing inline tools."""
    tool_ids = [tid.strip() for tid in tool_ids_csv.split(",") if tid.strip()]
    if not tool_ids:
        print("Error: no tool IDs provided")
        sys.exit(1)

    assistant = get_assistant()
    model = assistant["model"]

    # Remove inline tools if any, set standalone toolIds
    old_inline = len(model.pop("tools", []))
    model["toolIds"] = tool_ids

    result = patch_assistant({"model": model})
    new_count = len(result["model"].get("toolIds", []))
    print(f"Removed {old_inline} inline tools, set {new_count} standalone toolIds")
    for tid in result["model"].get("toolIds", []):
        try:
            tool = get_tool(tid)
            print(f"  - {tool['function']['name']} ({tid})")
        except Exception:
            print(f"  - {tid} (could not fetch)")


def upload_file_and_attach(file_path: str):
    """Upload a file to Vapi, create a knowledge base, and attach it to the assistant."""
    import os

    if not os.path.exists(file_path):
        print(f"Error: file not found: {file_path}")
        sys.exit(1)

    filename = os.path.basename(file_path)

    # Upload the file (multipart form, no Content-Type JSON header)
    upload_headers = {"Authorization": f"Bearer {VAPI_KEY}"}
    with open(file_path, "rb") as f:
        resp = requests.post(
            f"{API_BASE}/file",
            headers=upload_headers,
            files={"file": (filename, f)},
        )
    resp.raise_for_status()
    file_data = resp.json()
    file_id = file_data["id"]
    print(f"Uploaded file: {filename} -> {file_id}")

    # Create a knowledge base referencing the file
    kb_payload = {
        "provider": "canonical",
        "fileIds": [file_id],
    }
    resp = requests.post(f"{API_BASE}/knowledge-base", headers=HEADERS, json=kb_payload)
    resp.raise_for_status()
    kb_data = resp.json()
    kb_id = kb_data["id"]
    print(f"Created knowledge base: {kb_data.get('name', filename)} -> {kb_id}")

    # Attach to assistant via model.knowledgeBaseId (GET-merge-PATCH)
    assistant = get_assistant()
    model = assistant["model"]
    model["knowledgeBaseId"] = kb_id
    result = patch_assistant({"model": model})
    print(f"Attached knowledge base to assistant")
    print(f"Knowledge base ID: {result['model'].get('knowledgeBaseId', 'not set')}")


def create_tool(name: str, description: str, parameters: dict, messages: list = None):
    """Create a new standalone tool and add its ID to the assistant's toolIds."""
    assistant = get_assistant()
    server_url = assistant.get("serverUrl", "")

    tool_payload = {
        "type": "function",
        "function": {
            "name": name,
            "description": description,
            "parameters": parameters,
        },
        "server": {"url": server_url},
    }
    if messages:
        tool_payload["messages"] = messages

    resp = requests.post(f"{API_BASE}/tool", headers=HEADERS, json=tool_payload)
    resp.raise_for_status()
    tool_data = resp.json()
    tool_id = tool_data["id"]
    print(f"Created tool: {name} -> {tool_id}")

    # Add to assistant's toolIds (GET-merge-PATCH)
    model = assistant["model"]
    tool_ids = model.get("toolIds", [])
    tool_ids.append(tool_id)
    model["toolIds"] = tool_ids
    patch_assistant({"model": model})
    print(f"Added to assistant ({len(tool_ids)} total tools)")
    return tool_id


def create_find_nearest_location_tool():
    """Create the findNearestLocation standalone tool."""
    return create_tool(
        name="findNearestLocation",
        description="Find the nearest Carebridge Health Systems office location based on the caller's ZIP code. Use this when the caller asks about locations, where to go, or which office is closest to them. Only requires the caller's 5-digit ZIP code.",
        parameters={
            "type": "object",
            "properties": {
                "zip_code": {
                    "type": "string",
                    "description": "The caller's 5-digit US ZIP code"
                }
            },
            "required": ["zip_code"]
        },
        messages=[
            {"type": "request-start", "content": "Let me find the closest Carebridge location to you..."}
        ]
    )


def show_tools():
    """Print detailed tool config from standalone tools."""
    assistant = get_assistant()
    tools = get_standalone_tools(assistant)
    for t in tools:
        name = t["function"]["name"]
        msgs = t.get("messages", [])
        server_url = t.get("server", {}).get("url", "no server")
        print(f"\n{name} (id: {t['id']}):")
        print(f"  Server: {server_url}")
        print(f"  Description: {t['function']['description'][:80]}...")
        params = t["function"].get("parameters", {}).get("properties", {})
        required = t["function"].get("parameters", {}).get("required", [])
        for p, v in params.items():
            req = " (required)" if p in required else ""
            print(f"  Param: {p}{req} - {v.get('description', '')[:60]}")
        for m in msgs:
            print(f"  Message [{m['type']}]: '{m.get('content', '')[:60]}'")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Safe Vapi assistant updater")
    parser.add_argument("--prompt", help="Update system prompt from file")
    parser.add_argument("--server-url", help="Update server URL on assistant + all tools")
    parser.add_argument("--show-tools", action="store_true", help="Show detailed tool config")
    parser.add_argument("--set-tool-ids", help="Comma-separated tool IDs to set on assistant (replaces inline tools)")
    parser.add_argument("--upload-file", help="Upload a file to Vapi and attach as knowledge base")
    parser.add_argument("--create-location-tool", action="store_true", help="Create findNearestLocation standalone tool")
    args = parser.parse_args()

    if args.create_location_tool:
        create_find_nearest_location_tool()
    elif args.prompt:
        update_system_prompt(args.prompt)
    elif args.server_url:
        update_server_url(args.server_url)
    elif args.set_tool_ids:
        set_tool_ids(args.set_tool_ids)
    elif args.upload_file:
        upload_file_and_attach(args.upload_file)
    elif args.show_tools:
        show_tools()
    else:
        show_config()
