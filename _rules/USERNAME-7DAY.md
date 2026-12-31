# Username: one change every 7 days - the server-side half (staged, not deployed)

His rule: the first change after sign-up is free, then one change every 7 days counted from the
previous change.

**Built and measured in the app (build 2362, staging):** the change writes `femo-handle-changed-v1`
(epoch ms, as a JSON string like the other `femo-handle-*` keys) into `users/{uid}.data`, and the Set
row reads it back from the account and says "You can change your username again on <date>" instead of
letting the tap fail. That check is the app's own; a member who knows the console can still write the
handle from a browser console, because the deployed rules do not look at the timestamp yet.

**What the deployed rules would need** (Firebase console, his account - rules are not deployed from
this repo):

1. `users/{uid}`: keep the existing owner-only update, and add the clock. A rules condition cannot read
   a JSON-string timestamp, so the same moment is also written as a number field, `handleChangedAt`,
   on the account record. The condition:

   ```
   match /users/{uid} {
     allow update: if request.auth != null && request.auth.uid == uid
       && (
            !request.resource.data.diff(resource.data).affectedKeys().hasAny(['handleChangedAt'])
            || !resource.data.keys().hasAny(['handleChangedAt'])
            || request.time >= timestamp.date(1970, 1, 1) + duration.value(
                 (resource.data.handleChangedAt / 1000), 's') + duration.value(7, 'd')
          );
   }
   ```

2. `publicProfiles/{uid}`: `handle` is already in the allowed field list, so a handle write is accepted
   there today. Add `handleChangedAt` to that list if the public record is to carry the same clock.

The app-side line is already in place and needs no change when the rules land: it reads the account
record, and a server refusal now names the part that was refused ("the account record", "the public
profile record") instead of one generic sentence.
