# Live departure board setup (Firebase, free Spark plan)
1. Go to https://console.firebase.google.com and create a project (Analytics not needed).
2. Build > Realtime Database > Create Database > start in locked mode.
3. Rules tab: paste the rules below and Publish.
4. Copy the database URL into `firebaseUrl` in js/config.js.
5. Open board.html on the projector. Use "clear the board" before the event.

Anyone with the database URL can read or change progress. Only team numbers and progress are stored.

```json
{
  "rules": {
    "race2027": {
      ".read": true,
      "teams": {
        "$team": {
          ".write": "$team.matches(/^([1-9]|1[0-9]|2[0-4])$/)",
          "aRole": { ".validate": "(newData.val() === 'rb' || newData.val() === 'ff') && (!data.exists() || data.val() === newData.val())" }
        }
      }
    }
  }
}
```
