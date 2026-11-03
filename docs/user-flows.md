# User flows

## Screens
| Route | Purpose | Signed in? |
|---|---|---|
| /sign-in | Email code sign-in via Clerk | No |
| /home | SOS button, Call 112, dispatch number | Yes |
| /track/[id] | Live status of one SOS ticket | Yes |

## SOS flow
1. User opens /home. SOS and "Call 112" are always visible.
2. User taps SOS and picks a level (1 to 3).
3. App asks for location permission only now, then calls `consumer_trigger_sos`.
4. App opens /track/[id] and updates live on every status change.

## Status copy (what the consumer sees)
| DB status | Copy shown |
|---|---|
| open | We got your request. Finding help now. |
| assigned | Help is on the way. |
| arrived | Your mechanic has arrived. |
| closed | Request completed. |
| cancelled | This request was cancelled. |

Never use the word "rejected". Never show raw database errors.

## Error copy
| Code | Copy |
|---|---|
| NO_CONSUMER | Please sign in again. |
| NOT_AUTHENTICATED | Please sign in again. |
| (anything else) | Something went wrong. Try again, or call 112. |

## States every screen must handle
Loading, empty, error, offline. Call 112 stays visible in all of them.