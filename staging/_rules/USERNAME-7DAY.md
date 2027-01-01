# Username: one change every 7 days, enforced on the account

Status: prepared, not applied. Staging app writes the date line from the device today; this block moves the
rule to the account so it holds on any device.

## Paste this block into Firestore rules, in place of the existing `publicProfiles` block

```js
    // publicProfiles: one public record per member.
    match /publicProfiles/{uid} {
      allow read: if true;

      function owner() { return request.auth != null && request.auth.uid == uid; }

      function keysOk() {
        return request.resource.data.keys().hasOnly([
          'handle', 'uid', 'name', 'bio', 'ts', 'fig', 'photo', 'pub', 'robotColour', 'pc',
          'fcnt', 'wcnt', 'cntTs', 'pcnt', 'piBadge', 'tool', 'toolTs', 'handleChangedAt'
        ]);
      }

      // the handle is being changed: it differs from what the record holds now
      function handleChanging() {
        return request.resource.data.get('handle', null) != resource.data.get('handle', null);
      }

      // a handle change must stamp its own time, and must be at least 7 days after the last one
      function handleAllowed() {
        return !handleChanging() || (
          request.resource.data.get('handleChangedAt', null) == request.time &&
          (
            resource.data.get('handleChangedAt', null) == null ||
            request.time >= resource.data.get('handleChangedAt', null) + duration.value(7, 'd')
          )
        );
      }

      allow create: if owner()
        && request.resource.data.uid == uid
        && keysOk()
        && handleAllowed();

      allow update: if owner()
        && keysOk()
        && handleAllowed();

      allow delete: if owner();
    }
```

If the live block allows more keys than the list above, add them to that one line before pasting; the list
was taken from what the staging app writes today (handle, uid, name, bio, ts, fig, photo, pub, robotColour,
pc, fcnt, wcnt, cntTs, pcnt, piBadge, tool, toolTs).

## Two lines in Arabic for Femo

هذه القاعدة تسمح بتغيير اسم المستخدم مرة واحدة كل سبعة أيام: التغيير الأول يمر، وأي تغيير آخر قبل انقضاء السبعة أيام يرفضه الخادم نفسه لا الشاشة وحدها.
وتسجّل القاعدة وقت آخر تغيير في الحقل handleChangedAt داخل حساب العضو، وهو الحقل الذي تعتمده الشاشة لعرض تاريخ التغيير القادم.

## What still has to change in the app (one line, staging)

The app has to write `handleChangedAt` when it saves a new handle, or the rule never sees a date to count
from. The Set handler writes it with the claim:

```js
setDoc(doc(db, 'publicProfiles', uid), { handle: newHandle, handleChangedAt: serverTimestamp() }, { merge: true })
```

Until that ships, the rule allows the change but stamps nothing, so the 7 days are not counted.
