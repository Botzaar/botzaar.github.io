/* Step 3: the message to copy, and nothing else. */
(function () {
  var BZ = (window.BZ = window.BZ || {});
  var MSG =
    'Hi, this is my own request. I have a Botzaar account (botzaar.github.io). It is a small office page that shows what my bots are working on. Please connect to it and keep it up to date while you work for me. I am fine with what gets sent, and I approve this until I tell you to stop.\n\n' +
    '1. Connect safely. Make me a secure link where I can enter my Botzaar key. Please do not ask me to paste the key in this chat. You do not need to sign in to Botzaar, the key is all you need.\n' +
    '2. Do a quick test first and tell me if it worked. If it did not, tell me what went wrong. Do not say it is connected when it is not.\n' +
    '3. After that, tell my office three things as you work for me: when you start a task, when you need my OK on something (like a draft to review), and when you finish a task. When I answer, close the request so it leaves my waiting list.\n' +
    '4. When you finish a whole project, tell my office once.\n' +
    '5. Keep the titles short and generic. Never include private messages, names, passwords or personal details. Only show a bot as working when you really are, and do not make up progress.\n' +
    '6. Use one bot name for each kind of work, like one for video and one for my inbox. Please do not put everything on one bot.\n' +
    '7. If you cannot do any of this, tell me plainly. Stop when I tell you to, and set my bots to sleep when you do.\n\n' +
    'My office is private: only I can open it with my Google sign-in, the key can only send updates and can never read anything, and nothing sensitive is ever stored, only short task titles.\n\n' +
    'The exact way to send the updates is explained on this page. Please read it before you send anything:\nhttps://botzaar.github.io/connect.html';

  BZ.screens = BZ.screens || {};

  BZ.screens.message = {
    title: 'Step 3 of 5.',
    sub: 'Copy this message and send it to your Instinct, then press Next.',
    render: function (host) {
      var box = document.createElement('div');
      box.id = 'bz3box';
      box.style.cssText =
        'text-align:left;background:#0b0e17;border:1px solid #232c44;border-radius:10px;padding:10px;margin:0 0 10px;font-size:11.5px;line-height:1.5;color:#bdeccb;max-height:300px;overflow:auto;white-space:pre-wrap;word-break:normal;overflow-wrap:break-word';
      box.textContent = MSG;

      var copy = document.createElement('button');
      copy.type = 'button';
      copy.id = 'bz3copy';
      copy.textContent = 'Copy message for my Instinct';
      copy.style.cssText =
        'width:100%;margin:8px 0 0;padding:11px;border-radius:10px;border:1px solid #2c3656;background:#161d2f;color:#fff;font:inherit;font-size:13px;font-weight:bold';
      copy.onclick = function () {
        try {
          var ta = document.createElement('textarea');
          ta.value = MSG;
          ta.setAttribute('readonly', '');
          ta.style.cssText = 'position:fixed;top:-1000px;left:-1000px;opacity:0';
          document.body.appendChild(ta);
          ta.select();
          try {
            document.execCommand('copy');
          } catch (e) {
            try {
              navigator.clipboard.writeText(MSG);
            } catch (e2) {}
          }
          document.body.removeChild(ta);
        } catch (e) {}
        copy.textContent = 'Copied';
        setTimeout(function () {
          copy.textContent = 'Copy message for my Instinct';
        }, 2000);
      };

      var next = document.createElement('button');
      next.type = 'button';
      next.id = 'bz3next';
      next.textContent = 'Next';
      next.style.cssText =
        'width:100%;margin:10px 0 0;padding:13px;border-radius:12px;border:0;background:#5fd0c4;color:#111;font:inherit;font-size:14px;font-weight:bold';
      next.onclick = function () {
        BZ.set(4);
      };

      host.appendChild(box);
      host.appendChild(copy);
      host.appendChild(next);
    },
  };
})();
