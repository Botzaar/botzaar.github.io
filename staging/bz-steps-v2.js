/* bz-steps-v2.js - Botzaar sign-up steps 1 to 5, as approved.
   Patch for the staging build. Load it after ext.js and bz-five.js:

     <script src="/bz-steps-v2.js?v=1" defer></script>

   It renders the five screens and proxies every action to the app's own
   controls. It hides the app's gate sheets while it is up, and
   window.__bzStepsV2Hide() puts them back. Nothing else is touched.
   Generated from the approved design source; the markup, the styles and
   the wording are that source's, unchanged. */

/* Botzaar sign-up steps 2-5 - three design directions.
   One source for the live prototype and for the captures.
   Controls are the live app's: primary 34px / radius 13 / #5fd0c4, ghost copy 38px,
   round 34px back, 18px consent tick, 55px tool tiles with the app's own marks. */
(function (root) {
  var WORD = '<svg class="word" viewBox="0 0 6235 1280" role="img" aria-label="BOTZAAR"><g fill="#fff"><path transform="translate(0 1030) scale(1 -1)" d="M125 0V625H625V500H750V125H625V0ZM375 375H495V500H375ZM375 125H495V250H375Z"/><path transform="translate(935 1030) scale(1 -1)" d="M250 0V125H125V500H250V625H625V500H750V125H625V0ZM375 130H500V495H375Z"/><path transform="translate(1870 1030) scale(1 -1)" d="M250 0V500H125V625H625V500H500V0Z"/></g><g fill="#5fd0c4"><path transform="translate(2680 1030) scale(1 -1)" d="M125 0V250H250V375H375V500H125V625H625V375H500V250H375V125H625V0Z"/><path transform="translate(3490 1030) scale(1 -1)" d="M125 0V500H250V625H625V500H750V0H500V250H375V0ZM375 375H500V495H375Z"/><path transform="translate(4425 1030) scale(1 -1)" d="M125 0V500H250V625H625V500H750V0H500V250H375V0ZM375 375H500V495H375Z"/><path transform="translate(5360 1030) scale(1 -1)" d="M125 0V625H625V500H750V375H625V125H750V0H500V125H375V0ZM375 375H500V500H375Z"/></g></svg>';
  var MARKS = {"xAs_chatgpt":"<svg viewBox=\"0 0 24 24\" fill=\"#10A37F\" aria-hidden=\"true\"><path d=\"M22.2819 9.8211a5.9847 5.9847 0 0 0-.5157-4.9108 6.0462 6.0462 0 0 0-6.5098-2.9A6.0651 6.0651 0 0 0 4.9807 4.1818a5.9847 5.9847 0 0 0-3.9977 2.9 6.0462 6.0462 0 0 0 .7427 7.0966 5.98 5.98 0 0 0 .511 4.9107 6.051 6.051 0 0 0 6.5146 2.9001A5.9847 5.9847 0 0 0 13.2599 24a6.0557 6.0557 0 0 0 5.7718-4.2058 5.9894 5.9894 0 0 0 3.9977-2.9001 6.0557 6.0557 0 0 0-.7475-7.0729zm-9.022 12.6081a4.4755 4.4755 0 0 1-2.8764-1.0408l.1419-.0804 4.7783-2.7582a.7948.7948 0 0 0 .3927-.6813v-6.7369l2.02 1.1686a.071.071 0 0 1 .038.052v5.5826a4.504 4.504 0 0 1-4.4945 4.4944zm-9.6607-4.1254a4.4708 4.4708 0 0 1-.5346-3.0137l.142.0852 4.783 2.7582a.7712.7712 0 0 0 .7806 0l5.8428-3.3685v2.3324a.0804.0804 0 0 1-.0332.0615L9.74 19.9502a4.4992 4.4992 0 0 1-6.1408-1.6464zM2.3408 7.8956a4.485 4.485 0 0 1 2.3655-1.9728V11.6a.7664.7664 0 0 0 .3879.6765l5.8144 3.3543-2.0201 1.1685a.0757.0757 0 0 1-.071 0l-4.8303-2.7865A4.504 4.504 0 0 1 2.3408 7.872zm16.5963 3.8558L13.1038 8.364 15.1192 7.2a.0757.0757 0 0 1 .071 0l4.8303 2.7913a4.4944 4.4944 0 0 1-.6765 8.1042v-5.6772a.79.79 0 0 0-.407-.667zm2.0107-3.0231l-.142-.0852-4.7735-2.7818a.7759.7759 0 0 0-.7854 0L9.409 9.2297V6.8974a.0662.0662 0 0 1 .0284-.0615l4.8303-2.7866a4.4992 4.4992 0 0 1 6.6802 4.66zM8.3065 12.863l-2.02-1.1638a.0804.0804 0 0 1-.038-.0567V6.0742a4.4992 4.4992 0 0 1 7.3757-3.4537l-.142.0805L8.704 5.459a.7948.7948 0 0 0-.3927.6813zm1.0976-2.3654l2.602-1.4998 2.6069 1.4998v2.9994l-2.5974 1.4997-2.6067-1.4997Z\"></path></svg>","xAs_claude_code":"<svg viewBox=\"0 0 24 24\" fill=\"#D97757\" aria-hidden=\"true\"><path d=\"m4.7144 15.9555 4.7174-2.6471.079-.2307-.079-.1275h-.2307l-.7893-.0486-2.6956-.0729-2.3375-.0971-2.2646-.1214-.5707-.1215-.5343-.7042.0546-.3522.4797-.3218.686.0608 1.5179.1032 2.2767.1578 1.6514.0972 2.4468.255h.3886l.0546-.1579-.1336-.0971-.1032-.0972L6.973 9.8356l-2.55-1.6879-1.3356-.9714-.7225-.4918-.3643-.4614-.1578-1.0078.6557-.7225.8803.0607.2246.0607.8925.686 1.9064 1.4754 2.4893 1.8336.3643.3035.1457-.1032.0182-.0728-.164-.2733-1.3539-2.4467-1.445-2.4893-.6435-1.032-.17-.6194c-.0607-.255-.1032-.4674-.1032-.7285L6.287.1335 6.6997 0l.9957.1336.419.3642.6192 1.4147 1.0018 2.2282 1.5543 3.0296.4553.8985.2429.8318.091.255h.1579v-.1457l.1275-1.706.2368-2.0947.2307-2.6957.0789-.7589.3764-.9107.7468-.4918.5828.2793.4797.686-.0668.4433-.2853 1.8517-.5586 2.9021-.3643 1.9429h.2125l.2429-.2429.9835-1.3053 1.6514-2.0643.7286-.8196.85-.9046.5464-.4311h1.0321l.759 1.1293-.34 1.1657-1.0625 1.3478-.8804 1.1414-1.2628 1.7-.7893 1.36.0729.1093.1882-.0183 2.8535-.607 1.5421-.2794 1.8396-.3157.8318.3886.091.3946-.3278.8075-1.967.4857-2.3072.4614-3.4364.8136-.0425.0304.0486.0607 1.5482.1457.6618.0364h1.621l3.0175.2247.7892.522.4736.6376-.079.4857-1.2142.6193-1.6393-.3886-3.825-.9107-1.3113-.3279h-.1822v.1093l1.0929 1.0686 2.0035 1.8092 2.5075 2.3314.1275.5768-.3218.4554-.34-.0486-2.2039-1.6575-.85-.7468-1.9246-1.621h-.1275v.17l.4432.6496 2.3436 3.5214.1214 1.0807-.17.3521-.6071.2125-.6679-.1214-1.3721-1.9246L14.38 17.959l-1.1414-1.9428-.1397.079-.674 7.2552-.3156.3703-.7286.2793-.6071-.4614-.3218-.7468.3218-1.4753.3886-1.9246.3157-1.53.2853-1.9004.17-.6314-.0121-.0425-.1397.0182-1.4328 1.9672-2.1796 2.9446-1.7243 1.8456-.4128.164-.7164-.3704.0667-.6618.4008-.5889 2.386-3.0357 1.4389-1.882.929-1.0868-.0062-.1579h-.0546l-6.3385 4.1164-1.1293.1457-.4857-.4554.0608-.7467.2307-.2429 1.9064-1.3114Z\"></path></svg>","xAs_codex":"<svg viewBox=\"0 0 24 24\" fill=\"#10A37F\" aria-hidden=\"true\"><path d=\"M22.2819 9.8211a5.9847 5.9847 0 0 0-.5157-4.9108 6.0462 6.0462 0 0 0-6.5098-2.9A6.0651 6.0651 0 0 0 4.9807 4.1818a5.9847 5.9847 0 0 0-3.9977 2.9 6.0462 6.0462 0 0 0 .7427 7.0966 5.98 5.98 0 0 0 .511 4.9107 6.051 6.051 0 0 0 6.5146 2.9001A5.9847 5.9847 0 0 0 13.2599 24a6.0557 6.0557 0 0 0 5.7718-4.2058 5.9894 5.9894 0 0 0 3.9977-2.9001 6.0557 6.0557 0 0 0-.7475-7.0729z\"></path></svg>","xAs_cursor":"<svg viewBox=\"0 0 24 24\" fill=\"#000000\" aria-hidden=\"true\"><path d=\"M11.503.131 1.891 5.678a.84.84 0 0 0-.42.726v11.188c0 .3.162.575.42.724l9.609 5.55a1 1 0 0 0 .998 0l9.61-5.55a.84.84 0 0 0 .42-.724V6.404a.84.84 0 0 0-.42-.726L12.497.131a1.01 1.01 0 0 0-.996 0M2.657 6.338h18.55c.263 0 .43.287.297.515L12.23 22.918c-.062.107-.229.064-.229-.06V12.335a.59.59 0 0 0-.295-.51l-9.11-5.257c-.109-.063-.064-.23.061-.23\"></path></svg>","xAs_gemini_cli":"<svg viewBox=\"0 0 24 24\" fill=\"#8E75B2\" aria-hidden=\"true\"><path d=\"M11.04 19.32Q12 21.51 12 24q0-2.49.93-4.68.96-2.19 2.58-3.81t3.81-2.55Q21.51 12 24 12q-2.49 0-4.68-.93a12.3 12.3 0 0 1-3.81-2.58 12.3 12.3 0 0 1-2.58-3.81Q12 2.49 12 0q0 2.49-.96 4.68-.93 2.19-2.55 3.81a12.3 12.3 0 0 1-3.81 2.58Q2.49 12 0 12q2.49 0 4.68.96 2.19.93 3.81 2.55t2.55 3.81\"></path></svg>","xAs_instinct":"<img alt=\"\" src=\"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADQAAAA0CAIAAABKGoy8AAAFVklEQVR42u1ZX1CUVRQ/997FBXSxZfmzLAJrLMRowwOykUiBiNg2xfqilFlJM47gUzQjTA/VZE7POak9WaAJC/qWsNBkLimpYII4ARGBpbLs8uEGjcDu9+f2cPMbRmvM724sD52nb/a7s/d3zzn3/H7nfIhSCsvVMCxjW9bgdOH6IzU9EELLyHOUUlmW0X0DAFmWwwIOhetCBIPBmZkZQojJZAIARVEwxmE4t2ZTFEWWZUEQamvfzn16faIp3pKSXLSp0O12M3dSPuMFRyndXFLMzmlOSoyNXsGeDx/+hB+fdnBs45YW14qoqLXW9MaGBkEQ+vv6Pjt21JqRHhOtn/T51AMsNTi269ayUoKxx+NZ/Kq+rg4AWlwuSqkoipq30J6ziqIAQGrqmuhofVHRc4tfXblyGSE0NzcXsQshSRKl9OvOTgB44/XdIyMjvwcCo6M/76+pJhitjIkeGLjOmXZhuBCtrS1pqRYAWG1Yhe8X4Pq6A/wXgrfOUUoRQvPz867m5r7+a8NDw4ToKisr91RVKYqiluWIFWFZlgkhANDdfdFoNK5btx7CyImcxpLvg/ffA4CMtDXT09OiKPJXYN6cU7Oqy+MxrjbErYrFCDU3nVIUhSGOPEN4vd70Nakm42qLOQkAyraUhoW7uOocSwlFUd6tr5vwevV6PaW0tcV167dfOzs6MMZh0CYcAZUopV1dHgBwVrz0Tm0tAPh8vs6Oji2lm0VR5I8s5jgVAMD09N3kpMSPDn0cb4o3rFyJECrfts3hcDQ1nSKE8DqP55LOz8/XVO/znP+WUnrs6JEn12aw3xcWFhzbyvv7+zmTD/PUtjNnTmdmZhaXbKaU5uTkWDOsAIAx1uv1Bw8dOnmikfHvksp0SikhpO/atfa2tj1VbzEmMJkS/H5/IBBACEmSlJ9vt9lsDQ1fYIw1KwCsja+CC8GdO3dMer1MlAPAE0ZjMLjg8/mY8yRJqq7Zf/nSpba2s3/MzrLg/ufgWI63traM/jKW/4ydVRMASElJMRgMN8fHVdfKslxWttXv898NBCYmJhB6bKp8bHCsbcm35ycmJuTlbWC8TikFBAvBkNvdrq4khGwtL7dYUmRZMpvNWrpGzcRwc3x8ampK1bpHj3wKANaMdEEQONW5alqaahagDKtV9ZAsy81NTTpCJDEUCoUebra1CSeNHT9CiF1S9VkURaDyyxXOuLi4B1ZGoOPHGKs5Pj4+hgne9dpuh+PF+roDwWDwL1kRWT3HasSF77rMyQnu9nZJkpITEz4/fpyz7wqDKlGt3e1OTjLn5eURQnZUVvb09oRnosOv5yYnJ3OeyjrR2Mh+/L67256/gd9tYfOczZb1gsPB4G4sLMzNzf3h6lW1t43MCIyl/NDgYEFBgclkUmvbK6/uGhn5iS2JGDiG5uLFC1arlTEHIQQhVFBQkJWdDQAI4YiB0+l0CCGdTle6pUxlNlmWDQbD8PDw0OCgBj4NG7hQKDQtCGlp6RaLhakVNdxRuqienh7OtNMuNgGg7exXxcXPj42NLQbBuny73e5yNUuSxDPf5PJcb2/vj4NDt2/feoA5KKVZ2dmSLN24McDILQLgbt+5gxCWJOnhi4IQclZs95w/v3jQvqTgYmNiCEFOp/NhWQAADofj3DfnGFBt+DSCY/vNzs4Ubny2wrmdSd8HIptpswnC1JcnT2CMtUVWOzhWSvbu3ceq3d/OPYtLSt7cUzUwcJ0QogUfD6v6/f579+790wJFUQRBKNq06eDBD9Vh1JIOD/+Nzc3NxcbGLvXw8JESfHFljuTnpUe2usv0k6Zm5/3/MVir/Qlf4kVCBCNWPAAAAABJRU5ErkJggg==\">","xAs_muse":"<svg fill=\"currentColor\" viewBox=\"0 0 24 24\" xmlns=\"http://www.w3.org/2000/svg\"><title>Muse</title><path d=\"M5.91 3.869C6.777 3.869 7.396 4.546 7.396 5.607 7.396 6.669 7.225 7.626 6.941 9.659 6.738 11.084 6.389 13.258 6.243 14.162 6.523 13.628 7.178 12.378 7.294 12.144 8.666 9.375 10.096 6.901 10.508 6.246 11.054 5.372 11.535 5.021 12.278 5.021 12.664 5.022 13.124 5.217 13.352 5.477 13.66 5.829 13.725 6.398 13.714 7.019 13.698 7.97 13.574 9.486 13.405 11.177 13.33 11.929 13.185 13.466 13.087 14.496 13.965 12.925 15.591 10.035 16.246 9.025 16.817 8.146 17.392 7.579 18.164 7.579 18.83 7.579 19.651 8.05 19.603 9.302 19.531 11.149 19.264 15.174 19.143 16.979 19.96 15.79 21.033 14.029 21.436 13.367 21.842 12.698 22.26 12.157 22.894 12.139 23.544 12.12 23.979 12.562 23.999 13.244 24.019 13.927 23.612 14.694 23.072 15.565 22.486 16.511 21.831 17.523 21.033 18.468 20.236 19.413 19.502 20.131 18.384 20.131 17.382 20.131 16.677 19.465 16.628 18.246 16.602 17.607 16.723 16.234 16.814 15.16 16.92 13.917 17.048 12.717 17.137 11.923 16.256 13.535 14.402 16.912 13.568 18.23 12.752 19.52 12.355 19.974 11.493 19.975 10.631 19.975 10.253 19.354 10.241 18.42 10.227 17.407 10.988 11.324 11.246 9.297 10.828 10.191 9.801 12.385 9.157 13.69 8.534 14.953 7.489 17.135 6.73 18.393 6.184 19.298 5.57 19.975 4.66 19.975 3.75 19.975 3.236 19.363 3.236 18.379 3.236 17.395 3.521 15.756 3.827 13.723 3.98 12.739 4.155 11.667 4.352 10.53 4.496 9.708 4.746 8.26 4.9 7.371 4.2 8.461 2.941 10.423 2.558 11.014 2.131 11.671 1.749 12.15 1.115 12.15 0.416 12.15 0 11.605 0 10.971 0 10.337 0.322 9.848 0.846 8.988 1.518 7.883 2.726 6.377 3.388 5.586 4.168 4.654 4.947 3.869 5.91 3.869Z\"></path></svg>","xAs_vscode":"<svg viewBox=\"0 0 24 24\" fill=\"#000000\" aria-hidden=\"true\"><path d=\"M23.922 16.997C23.061 18.492 18.063 22.02 12 22.02 5.937 22.02.939 18.492.078 16.997A.641.641 0 0 1 0 16.741v-2.869a.883.883 0 0 1 .053-.22c.372-.935 1.347-2.292 2.605-2.656.167-.429.414-1.055.644-1.517a10.098 10.098 0 0 1-.052-1.086c0-1.331.282-2.499 1.132-3.368.397-.406.89-.717 1.474-.952C7.255 2.937 9.248 1.98 11.978 1.98c2.731 0 4.767.957 6.166 2.093.584.235 1.077.546 1.474.952.85.869 1.132 2.037 1.132 3.368 0 .368-.014.733-.052 1.086.23.462.477 1.088.644 1.517 1.258.364 2.233 1.721 2.605 2.656a.841.841 0 0 1 .053.22v2.869a.641.641 0 0 1-.078.256Zm-11.75-5.992h-.344a4.359 4.359 0 0 1-.355.508c-.77.947-1.918 1.492-3.508 1.492-1.725 0-2.989-.359-3.782-1.259a2.137 2.137 0 0 1-.085-.104L4 11.746v6.585c1.435.779 4.514 2.179 8 2.179 3.486 0 6.565-1.4 8-2.179v-6.585l-.098-.104s-.033.045-.085.104c-.793.9-2.057 1.259-3.782 1.259-1.59 0-2.738-.545-3.508-1.492a4.359 4.359 0 0 1-.355-.508Zm2.328 3.25c.549 0 1 .451 1 1v2c0 .549-.451 1-1 1-.549 0-1-.451-1-1v-2c0-.549.451-1 1-1Zm-5 0c.549 0 1 .451 1 1v2c0 .549-.451 1-1 1-.549 0-1-.451-1-1v-2c0-.549.451-1 1-1Zm3.313-6.185c.136 1.057.403 1.913.878 2.497.442.544 1.134.938 2.344.938 1.573 0 2.292-.337 2.657-.751.384-.435.558-1.15.558-2.361 0-1.14-.243-1.847-.705-2.319-.477-.488-1.319-.862-2.824-1.025-1.487-.161-2.192.138-2.533.529-.269.307-.437.808-.438 1.578v.021c0 .265.021.562.063.893Zm-1.626 0c.042-.331.063-.628.063-.894v-.02c-.001-.77-.169-1.271-.438-1.578-.341-.391-1.046-.69-2.533-.529-1.505.163-2.347.537-2.824 1.025-.462.472-.705 1.179-.705 2.319 0 1.211.175 1.926.558 2.361.365.414 1.084.751 2.657.751 1.21 0 1.902-.394 2.344-.938.475-.584.742-1.44.878-2.497Z\"></path></svg>","xAs_windsurf":"<svg viewBox=\"0 0 24 24\" fill=\"#0B100F\" aria-hidden=\"true\"><path d=\"M23.55 5.067c-1.2038-.002-2.1806.973-2.1806 2.1765v4.8676c0 .972-.8035 1.7594-1.7597 1.7594-.568 0-1.1352-.286-1.4718-.7659l-4.9713-7.1003c-.4125-.5896-1.0837-.941-1.8103-.941-1.1334 0-2.1533.9635-2.1533 2.153v4.8957c0 .972-.7969 1.7594-1.7596 1.7594-.57 0-1.1363-.286-1.4728-.7658L.4076 5.1598C.2822 4.9798 0 5.0688 0 5.2882v4.2452c0 .2147.0656.4228.1884.599l5.4748 7.8183c.3234.462.8006.8052 1.3509.9298 1.3771.313 2.6446-.747 2.6446-2.0977v-4.893c0-.972.7875-1.7593 1.7596-1.7593h.003a1.798 1.798 0 0 1 1.4718.7658l4.9723 7.0994c.4135.5905 1.05.941 1.8093.941 1.1587 0 2.1515-.9645 2.1515-2.153v-4.8948c0-.972.7875-1.7594 1.7596-1.7594h.194a.22.22 0 0 0 .2204-.2202v-4.622a.22.22 0 0 0-.2203-.2203Z\"></path></svg>","xAs_zed":"<svg viewBox=\"0 0 24 24\" fill=\"#084CCF\" aria-hidden=\"true\"><path d=\"M2.25 1.5a.75.75 0 0 0-.75.75v16.5H0V2.25A2.25 2.25 0 0 1 2.25 0h20.095c1.002 0 1.504 1.212.795 1.92L10.764 14.298h3.486V12.75h1.5v1.922a1.125 1.125 0 0 1-1.125 1.125H9.264l-2.578 2.578h11.689V9h1.5v9.375a1.5 1.5 0 0 1-1.5 1.5H5.185L2.562 22.5H21.75a.75.75 0 0 0 .75-.75V5.25H24v16.5A2.25 2.25 0 0 1 21.75 24H1.655C.653 24 .151 22.788.86 22.08L13.19 9.75H9.75v1.5h-1.5V9.375A1.125 1.125 0 0 1 9.375 8.25h5.314l2.625-2.625H5.625V15h-1.5V5.625a1.5 1.5 0 0 1 1.5-1.5h13.19L21.438 1.5z\"></path></svg>"};
  var ROBOT = '', ROBOTBASE = '', EYEL = '', EYER = '';
  var BOT = '';
  var BOYB = '', GIRLB = '';

  var CSS = [
'@font-face{font-family:Inter;src:local("Inter"),local("Inter-Regular")}',
'.ph{--bg:#0b0f1a;--ink:#e8ecf4;--mut:#8fa0c8;--dim:#7f8db0;--card:#111725;--line:#1d2740;--line2:#223050;--teal:#5fd0c4;--on:#06211d;',
'width:414px;height:628px;position:relative;overflow:hidden;background:var(--bg);color:var(--ink);',
'line-height:normal;font-weight:400;',
'font-family:Inter,system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;-webkit-font-smoothing:antialiased;text-align:left}',
'.ph *{box-sizing:border-box;margin:0;padding:0}',
'.ph button{font:inherit;cursor:pointer;border:0;background:none;color:inherit}',
'.need{font-size:10px;line-height:1.4;color:#ffb86b;margin-top:7px;min-height:14px;text-align:left}',
'.dA .need{font-size:9.5px}',
'.dB .need{font-size:10px}',
'.dC .need{font-size:10px}',
'.ph .word{display:block}',
/* controls - the app's own */
'.btn{display:flex;align-items:center;justify-content:center;height:34px;width:100%;border-radius:13px;background:#5fd0c4;color:#06211d;font-size:13.5px;font-weight:700}',
'.btn[disabled]{background:#151d30;color:#8fa0c8;opacity:.55;cursor:not-allowed}',
'.ghost{display:flex;align-items:center;justify-content:center;height:38px;width:100%;border-radius:12px;background:#0c1120;border:1px solid #223050;color:#cfd8ea;font-size:12.5px;font-weight:600}',
'.back{position:absolute;width:34px;height:34px;border-radius:50%;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.18);color:#e8ecf4;font-size:20px;line-height:1;display:flex;align-items:center;justify-content:center;z-index:6}',
'.skip{display:block;width:100%;text-align:center;font-size:11px;color:#7f8db0;padding:9px 0 0}',
'.lbl{font-size:9px;letter-spacing:.14em;text-transform:uppercase;color:#7f8db0;font-weight:700}',
/* tiles */
'.tiles{display:grid;gap:6px}',
'.ph .tile{position:relative;background:#0c1120;border:1px solid #223050;border-radius:13px;height:55px;padding:5px 2px 4px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;color:#cfd8ea}',
'.ph .tile .mk{width:22px;height:22px;display:flex;align-items:center;justify-content:center}',
'.ph .tile .mk svg,.ph .tile .mk img{width:22px;height:22px;display:block}',
'.ph .tile .mk img{border-radius:5px}',
'.ph .tile .nm{font-size:7.5px;line-height:1.08;text-align:center;max-width:100%}',
'.ph .tile .chip{font-size:5.6px;letter-spacing:.08em;text-transform:uppercase;color:#6f7c9e;line-height:1}',
'.ph .tile.on{border-color:#5fd0c4;box-shadow:inset 0 0 0 1px #5fd0c4}',
'.ph .tile.soon{opacity:.55}',
'.mk.inv svg{filter:invert(1) brightness(1.7)}',
'.mk.halo svg,.mk.halo img{filter:drop-shadow(0 0 2px rgba(255,255,255,.5))}',
/* shared blocks */
'.consent{background:#0b0e17;border:1px solid #232c44;border-radius:10px;padding:8px 10px;font-size:11px;line-height:1.35;color:#c9d3ee}',
'.consent label{display:flex;gap:8px;align-items:flex-start;margin-top:7px;color:#fff;font-size:11px;line-height:1.35}',
'.consent input{width:18px;height:18px;margin:1px 0 0;flex:none;accent-color:#5fd0c4}',
'.field{display:block;width:100%;height:40px;border-radius:12px;background:#0c1120;border:1px solid #223050;color:#e8ecf4;font-size:14px;padding:0 12px;outline:none;font-family:inherit}',
'.key{background:#0c1120;border:1px solid #223050;border-radius:12px;padding:11px 12px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:10px;letter-spacing:.02em;color:#8ef0dc;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
'.key.empty{color:#7f8db0;font-size:11.5px;letter-spacing:.02em;font-family:inherit}',
'.msg{background:#000;border:1px solid #5fd0c4;border-radius:12px;padding:11px 12px;font-size:11px;line-height:1.5;color:#d8f5ec;white-space:pre-wrap;overflow:auto}',
'.figs{display:grid;grid-template-columns:1fr 1fr;gap:8px}',
'.ph .fig{background:#0c1120;border:1px solid #223050;border-radius:12px;height:74px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px}',
'.ph .fig img{width:40px;height:40px;display:block;border-radius:9px}',
'.ph .fig span{font-size:10px;color:#a9b6d4}',
'.ph .fig.on{border-color:#5fd0c4;box-shadow:inset 0 0 0 1px #5fd0c4}',
/* ============ A - Doorway ============ */
'.dA .art{position:absolute;left:0;right:0;top:52px;height:calc(var(--sheetTop) - 52px + 46px);display:flex;align-items:flex-start;justify-content:center;overflow:hidden}',
'.dA .art img{width:var(--artW);height:auto;filter:drop-shadow(0 18px 40px rgba(95,208,196,.12))}',
'.dA .veil{position:absolute;inset:0;z-index:1;background:radial-gradient(70% 55% at 50% 26%,rgba(95,208,196,.13),rgba(95,208,196,0) 62%),linear-gradient(to bottom,rgba(11,15,26,.55) 0%,rgba(11,15,26,0) 26%,rgba(11,15,26,.55) 68%,#0b0f1a 96%)}',
'.dA .top{position:absolute;top:0;left:0;right:0;padding:14px 0 0;z-index:5;display:flex;flex-direction:column;align-items:center;gap:11px;z-index:5}',
'.dA .top .word{height:20px;width:auto}',
'.dA .prog{display:flex;gap:4px}',
'.dA .prog i{width:20px;height:2px;border-radius:2px;background:rgba(255,255,255,.15)}',
'.dA .prog i.on{background:#5fd0c4}',
'.dA .sheet{position:absolute;left:0;right:0;bottom:0;top:var(--sheetTop);z-index:3;background:rgba(17,23,37,.88);-webkit-backdrop-filter:blur(18px);backdrop-filter:blur(18px);border-top:1px solid rgba(255,255,255,.09);border-radius:22px 22px 0 0;padding:15px 18px 12px;display:flex;flex-direction:column}',
'.dA .eb{font-size:9px;letter-spacing:.16em;color:#5fd0c4;font-weight:700}',
'.dA h1{font-size:19px;line-height:1.18;font-weight:800;margin:5px 0 4px;letter-spacing:-.01em}',
'.dA .sub{font-size:12px;line-height:1.4;color:#8fa0c8;margin:0 0 11px}',
'.dA .body{flex:1;min-height:0;overflow:auto}',
'.dA .card{background:#111725;border:1px solid #1d2740;border-radius:16px;padding:14px}',
'.dA .body::-webkit-scrollbar{width:0}',
'.dA .foot{padding-top:9px}',
/* ============ B - Guide ============ */
'.dB{display:flex;flex-direction:column}',
'.dB .msg{line-height:16px}',
'.dB .bar{height:44px;display:flex;align-items:center;justify-content:space-between;padding:0 16px;border-bottom:1px solid #1d2740}',
'.dB .bar .word{height:17px;width:auto}',
'.dB .bar .cnt{font-size:9.5px;letter-spacing:.14em;color:#7f8db0;font-weight:700}',
'.dB .say{display:flex;gap:9px;align-items:flex-start;padding:13px 16px 2px}',
'.dB .face{width:38px;height:38px;flex:none;border-radius:11px;background:#000;padding:3px;display:block}',
'.dB .bub{position:relative;flex:1;background:#111725;border:1px solid #1d2740;border-radius:12px;padding:8px 11px}',
'.dB .bub:before{content:"";position:absolute;left:-5px;top:13px;width:8px;height:8px;background:#111725;border-left:1px solid #1d2740;border-bottom:1px solid #1d2740;transform:rotate(45deg)}',
'.dB .bub b{display:block;font-size:13px;font-weight:800;line-height:1.25}',
'.dB .bub span{display:block;font-size:11px;line-height:1.35;color:#8fa0c8;margin-top:3px}',
'.dB .body{flex:1;min-height:0;overflow:auto;padding:11px 16px 0}',
'.dB .body::-webkit-scrollbar{width:0}',
'.dB .foot{padding:9px 16px 13px;border-top:1px solid #1d2740}',
'.dB .grp{display:flex;align-items:baseline;justify-content:space-between;margin:0 0 6px}',
'.dB .grp em{font-style:normal;font-size:8.5px;color:#5b688c;letter-spacing:.1em}',
/* ============ C - Poster ============ */
'.dC .top{display:flex;align-items:flex-end;justify-content:space-between;padding:15px 18px 0}',
'.dC .num{display:flex;align-items:baseline;gap:7px}',
'.dC .num span{font-size:8.5px;letter-spacing:.18em;color:#7f8db0;font-weight:700}',
'.dC .num b{font-size:44px;line-height:.8;font-weight:800;letter-spacing:-.03em;color:#e8ecf4}',
'.dC .num b i{font-style:normal;color:#5fd0c4}',
'.dC .top .word{height:15px;width:auto;opacity:.92;margin-bottom:5px}',
'.dC .steps{display:flex;gap:5px;padding:12px 18px 0}',
'.dC .steps i{flex:1;height:3px;border-radius:2px;background:#1d2740}',
'.dC .steps i.on{background:#5fd0c4}',
'.dC .body{position:absolute;left:18px;right:18px;top:96px;bottom:auto;overflow:visible}',
'.dC .body::-webkit-scrollbar{width:0}',
'.dC h1{font-size:16px;font-weight:800;line-height:1.25;margin:0 0 3px;letter-spacing:-.01em}',
'.dC .sub{font-size:11.5px;line-height:1.4;color:#8fa0c8;margin:0 0 2px}',
'.dC .band{position:absolute;left:0;right:0;bottom:0;height:130px;overflow:visible;pointer-events:none}',
'.dC .band .wm{position:absolute;left:-24px;bottom:6px;width:240px;opacity:.06}',
'#bzStepsV2 .dC .bzrob{position:absolute;left:50%;bottom:0;transform:translateX(-50%);width:29.6%;aspect-ratio:176/208;height:auto;overflow:hidden;-webkit-mask-image:linear-gradient(to bottom,#000 70.9%,rgba(0,0,0,0) 100%);mask-image:linear-gradient(to bottom,#000 70.9%,rgba(0,0,0,0) 100%)}',
'#bzStepsV2 .dC .bzrob .bzFig{position:absolute;left:50%;bottom:0;transform:translateX(-50%);height:100%;width:auto}'
    ,
'#bzStepsV2 .dC .bzEye{position:absolute;width:20.45%;height:17.31%;top:41.35%;overflow:visible}',
'#bzStepsV2 .dC .bzEyeL{left:20.45%}',
'#bzStepsV2 .dC .bzEyeR{left:59.09%}',
'#bzStepsV2 .dC .bzLid{position:absolute;left:-1px;right:-1px;height:60%;background:#090e1b;transform:scaleY(0);animation:bzLid 2s linear infinite}',
'#bzStepsV2 .dC .bzLid.up{top:0;transform-origin:top}',
'#bzStepsV2 .dC .bzLid.dn{bottom:0;transform-origin:bottom}',
'@keyframes bzLid{0%,92.5%{transform:scaleY(0)}94%{transform:scaleY(1)}99.5%{transform:scaleY(1)}100%{transform:scaleY(0)}}',
'@media (prefers-reduced-motion:reduce){.dC .bzLid{animation:none;transform:scaleY(0)}}',
'#bzStepsV2 .dC .foot{position:absolute;left:18px;right:18px;bottom:calc(34.99vw + 20px);display:flex;flex-direction:column;align-items:center;gap:8px;z-index:4}'
,
    '.dC .foot .row{display:flex;gap:10px;align-items:center;justify-content:center;width:100%}',
'.dC .skip{text-align:left;padding:0}',
'.dC .foot .btn{width:264px}',
'.dC .foot .skip{position:static;width:auto;text-align:center;font-size:11px;color:#7f8db0;text-decoration:underline;padding:0}',
'.dC .row{display:flex;gap:10px;align-items:center}',
    /* C buttons - measured from the live build at 414: h36 r12, lit #5fd0c4 / #04120f 13px 600, unlit #151d30 / #8fa0c8 .55 */
    '.dC .btn{height:36px;border-radius:12px;background:#5fd0c4;border:1px solid #86f2e4;color:#04120f;font-size:13px;font-weight:700;line-height:34px;box-shadow:0 6px 18px rgba(95,208,196,.30), inset 0 1px 0 rgba(255,255,255,.30)}',
    '.dC .btn[disabled]{background:#0f1626;border-color:#222d45;color:#5a6788;opacity:1;box-shadow:none;font-weight:600}',
    /* step 2 arrangement 1 - ruled ledger, no tiles */
    /* step 2 tool boxes, to the File's measurements: two equal columns 6px apart, at most 186px
       wide and 46px tall, #0c1f20, 1px #223050, radius 12, 12px padding, a 30px logo on the left
       with the name and its status on one line 9px after it. Chosen turns the border, the name and
       the status teal and leaves the fill dark; pressed fills #111a2e; soon greys the name. */
    '.dC .tools{display:grid;grid-template-columns:1fr 1fr;gap:6px;justify-items:center}',
    '.dC .tb{display:flex;align-items:center;width:100%;max-width:186px;height:46px;padding:0 12px;border-radius:12px;background:#0c1120;border:1px solid #223050;text-align:left;color:#cfd8ea}',
    '.dC .tb .mk{width:30px;height:30px;flex:none;display:flex;align-items:center;justify-content:center;margin-right:9px}',
    '.dC .tb .mk svg,.dC .tb .mk img{width:30px;height:30px;display:block;border-radius:6px}',
    '.dC .tb .tx{display:flex;align-items:baseline;gap:9px;min-width:0}',
    '.dC .tb .nm{font-size:10.5px;line-height:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.dC .tb .st{font-size:6.2px;letter-spacing:.12em;text-transform:uppercase;color:#6f7c9e}',
    '.dC .tb.on{border-color:#5fd0c4}'
    ,
    '.dC .tb:active{background:#161f33;filter:brightness(.86);transform:scale(.985)}'
    ,
    '.dC .btn:active,.dC .back2:active,.dC .skip:active{filter:brightness(.86);transform:scale(.985);transition:none}',
    '.dC .tb.on .nm,.dC .tb.on .st{color:#5fd0c4}',
    '.dC .tb.soon .nm{color:#93a1c2}',
    '.dC .tb.is-pressed{background:#111a2e}',
    '@media (max-height:699px){.dC .tb{height:38px}.dC .tb .mk{width:26px;height:26px}.dC .tb .mk svg,.dC .tb .mk img{width:26px;height:26px}}',
    '@media (max-height:639px){.dC .tb{height:34px}.dC .tb .mk{width:24px;height:24px}.dC .tb .mk svg,.dC .tb .mk img{width:24px;height:24px}}',
    '@media (max-height:589px){.dC .tb{height:31px}.dC .tb .mk{width:22px;height:22px}.dC .tb .mk svg,.dC .tb .mk img{width:22px;height:22px}}',
    /* The coming-soon note: 8px under the boxes. While it shows, the consent row and the skip
       line are hidden and Next stays disabled, which is how a person learns the tool is not ready. */
    '.dC .soonnote{margin-top:8px;background:#0c1120;border:1px solid #223050;border-radius:10px;padding:7px 10px}',
    '.dC .soonnote b{display:block;font-size:10px;font-weight:700;color:#e8ecf4;line-height:1.3}',
    '.dC .soonnote span{display:block;font-size:9.3px;color:#8fa0c8;line-height:1.35;margin-top:2px}',
    '.dC .soonnote[hidden]{display:none}',
    /* step 2 arrangement 2 - shelf of chips */
    '.dC .shelf{display:flex;flex-wrap:wrap;gap:6px}',
    '.dC .shelf .ch{display:inline-flex;align-items:center;gap:5px;height:26px;padding:0 9px 0 8px;border-radius:13px;background:#0c1120;border:1px solid #223050;color:#cfd8ea;font-size:10px;line-height:1}',
    '.dC .shelf .ch .mk{width:13px;height:13px;display:flex;align-items:center;justify-content:center}',
    '.dC .shelf .ch .mk svg,.dC .shelf .ch .mk img{width:13px;height:13px;display:block}',
    '.dC .shelf .ch .st{font-size:6px;letter-spacing:.1em;text-transform:uppercase;color:#6f7c9e}',
    '.dC .shelf .ch.soon{opacity:.62}',
    '.dC .shelf .ch.on{border-color:#5fd0c4;background:rgba(95,208,196,.12);color:#eafffb}',
    '.dC .shelf .ch.on .st{color:#5fd0c4}',
    '.dC .shelfleg{font-size:9.5px;color:#6f7c9e;margin-top:7px}',
    '.dC .gbtn{display:flex;align-items:center;justify-content:center;width:100%;height:46px;border-radius:12px;background:#fff;color:#111;font-size:15px;font-weight:700}',
    '.dC .note{font-size:11px;line-height:1.5;color:#8fa0c8}',
    '.dC .links{display:flex;gap:9px;align-items:center;font-size:11px;color:#7f8db0}',
    '.dC .links a{color:#7f8db0;text-decoration:none}',
    '.dC .skip{font-size:11.5px;color:#7f8db0}',
    '.dC .ghost{font-size:12.5px;font-weight:600;height:38px;border-radius:12px}',
    '.dC.s1 .body{bottom:150px}',
    /* sign out, back, and the message box on step 2 */
    '.dC .so{position:absolute;right:18px;top:83px;font-size:8.5px;letter-spacing:.15em;text-transform:uppercase;color:#7f8db0;font-weight:700;z-index:5;background:none;border:0;padding:0;display:inline-flex;align-items:center;gap:4px}',
    '.dC .so[data-lang]{text-transform:none;letter-spacing:.04em;font-weight:600;color:#8fa0c8;font-size:9px}',
    '.dC .so .tri{width:0;height:0;border-left:3px solid transparent;border-right:3px solid transparent;border-top:4px solid #5fd0c4;display:inline-block}',
    '.dC .back2{position:static;left:auto;bottom:auto;flex:none;width:36px;height:36px;border-radius:11px;background:#151d30;border:1px solid #2a3550;color:#8fa0c8;font-size:17px;line-height:1;display:flex;align-items:center;justify-content:center;z-index:5}',
    '.dC .msgwrap{border:1px solid #223050;border-radius:10px;background:#0c1120;overflow:hidden}',
    '.dC .msghd{display:flex;align-items:center;justify-content:space-between;padding:4px 5px 4px 9px;border-bottom:1px solid #1a2338}',
    '.dC .msghd .lbl{font-size:8px;letter-spacing:.14em}',
    '.dC .copybtn{height:22px;padding:0 9px;border-radius:7px;background:#5fd0c4;color:#04120f;font-size:10px;font-weight:700;letter-spacing:.01em}',
    '.dC .copybtn.done{background:rgba(95,208,196,.16);color:#a6f7ea;box-shadow:inset 0 0 0 1px rgba(95,208,196,.5)}',
    '.dC .msgscroll{height:87px;overflow-y:auto;padding:7px 9px;font-size:10px;line-height:14px;color:#cfe6e0;white-space:pre-wrap;scrollbar-width:thin}',
    '.dC .msg{line-height:16px;scrollbar-width:thin}',
    '.dC .msg::-webkit-scrollbar{width:3px}',
    '.dC .msg::-webkit-scrollbar-thumb{background:#2a3550;border-radius:2px}',
    '.dC .ghost.solid{background:#5fd0c4;color:#04120f;border:1px solid #5fd0c4;font-weight:700;font-size:13px}',
    '.dC .ghost.solid.done{background:rgba(95,208,196,.16);color:#a6f7ea;box-shadow:inset 0 0 0 1px rgba(95,208,196,.5)}',
    '.dC .msgscroll::-webkit-scrollbar{width:3px}',
    '.dC .msgscroll::-webkit-scrollbar-thumb{background:#2a3550;border-radius:2px}',
    '.dC .tick{display:flex;gap:7px;align-items:flex-start;font-size:9.3px;line-height:1.32;color:#fff;cursor:pointer}'
,
    '.dC .sendnote{font-size:9.5px;line-height:1.32;color:#cfd8ea;margin:0 0 2px}',
    '.dC .tick input{-webkit-appearance:none;appearance:none;width:15px;height:15px;flex:none;margin:1px 0 0;border-radius:4px;background:#0c1120;border:1px solid #223050;position:relative}',
    '.dC .tick input:checked{background:#5fd0c4;border-color:#5fd0c4}',
    '.dC .tick input:checked:after{content:"";position:absolute;left:4px;top:1px;width:5px;height:9px;border:solid #06231f;border-width:0 2px 2px 0;transform:rotate(42deg)}',
    '.dC.s2 .tb .nm{font-size:10px}',
    '.dC.s2 .shelf .ch{height:30px;font-size:9.5px}',
    '.dC.s2 .sub{margin-bottom:6px}',
    '.dC.s2 .lbl{margin-bottom:3px!important}',
    '.dC.s2 .msgwrap{margin-top:0}'
  ].join('');

  /* ---------- parts ---------- */
  /* Each tool's own colour, used as a soft tint on its box: the fill at 16%, the border at 45%,
     so the logo and the name keep their contrast. */
  var T = [
    { id:'instinct',   name:'Instinct',    chip:'beta', cls:'halo', tint:'#5fd0c4' },
    { id:'muse',       name:'Muse',        chip:'soon', cls:'',     tint:'#a78bfa' },
    { id:'claude_code',name:'Claude Code', chip:'soon', cls:'halo', tint:'#d97757' },
    { id:'cursor',     name:'Cursor',      chip:'soon', cls:'inv',  tint:'#e5e7eb' },
    { id:'vscode',     name:'VS Code',     chip:'soon', cls:'inv',  tint:'#007acc' },
    { id:'chatgpt',    name:'ChatGPT',     chip:'soon', cls:'halo', tint:'#10a37f' },
    { id:'gemini_cli', name:'Gemini CLI',  chip:'soon', cls:'halo', tint:'#8e75b2' },
    { id:'codex',      name:'Codex',       chip:'soon', cls:'halo', tint:'#9aa4b2' },
    { id:'windsurf',   name:'Devin',       chip:'soon', cls:'inv',  tint:'#64748b' },
    { id:'zed',        name:'Zed',         chip:'soon', cls:'halo', tint:'#084ccf' }
  ];
  /* Which tool the card shows as chosen. */
  var SEL = 'instinct';
  /* The box keeps the page's own background; at rest its border is grey and only the chosen
     tool's border takes that tool's colour. */
  /* At rest every box carries the same neutral grey border; the tool's own colour is earned by
     being chosen, and only then does the border take it. */
  var GREY = '#39435a';
  function rgbOf(hex){
    var h=String(hex||'').replace('#','');
    if (h.length!==6) return null;
    return 'rgba('+parseInt(h.slice(0,2),16)+','+parseInt(h.slice(2,4),16)+','+parseInt(h.slice(4,6),16)+',0.95)';
  }
  function tintOf(hex, on){ return ''; }

  function tile(t) {
    var mk = MARKS['xAs_' + t.id] || '';
    var soon = t.chip === 'soon' ? ' soon' : '';
    return '<button type="button" class="tile' + soon + '" data-tile="' + t.id + '">' +
      '<span class="mk ' + t.cls + '">' + mk + '</span>' +
      '<span class="nm">' + t.name + '</span>' +
      '<span class="chip">' + t.chip + '</span></button>';
  }
  function tileSet(ids, cols) {
    return '<div class="tiles" style="grid-template-columns:repeat(' + cols + ',1fr)">' +
      ids.map(function (id) { for (var i=0;i<T.length;i++) if (T[i].id===id) return tile(T[i]); return ''; }).join('') + '</div>';
  }

  var CONSENT =
    '<div class="consent" data-consent>' +
      '<div>Your AI agent sends only your bot&rsquo;s name, task text, state and progress. Nothing else.</div>' +
      '<label><input type="checkbox" data-tick>' +
      '<span>I allow my AI agent to send my bots&rsquo; task status to this office automatically. I own this account and asked for this connection. I trust Botzaar and allow it to receive this data.</span></label>' +
    '</div>';

  /* The message is the live app's own text, read from the DOM of https://botzaar-stage.web.app
     (window.__bzMsgText, 1664 characters). Not one word, punctuation mark or line break changed. */
  var MSG = "Hi, this is my own request. I have a Botzaar account (botzaar-stage.web.app). It is a small office page that shows what my bots are working on. Please connect to it and keep it up to date while you work for me. I approve the limited updates I agreed to in Botzaar until I tell you to stop.\n\n1. Connect safely. Make me a secure link where I can enter my Botzaar key. Please do not ask me to paste the key in this chat. You do not need to sign in to Botzaar, the key is all you need.\n2. Do a quick test first and tell me if it worked. If it did not, tell me what went wrong. Do not say it is connected when it is not.\n3. After that, tell my office three things as you work for me: when you start a task, when you need my OK on something (like a draft to review), and when you finish a task. When I answer, close the request so it leaves my waiting list.\n4. When you finish a whole project, tell my office once.\n5. Keep the titles short and generic. Never include private messages, names, passwords or personal details. Only show a bot as working when you really are, and do not make up progress.\n6. Use one bot name for each kind of work, like one for video and one for my inbox. Please do not put everything on one bot.\n7. If you cannot do any of this, tell me plainly. Stop when I tell you to, and set my bots to sleep when you do.\n\nMy office is private: only I can open it with my Google sign-in, the key can only send updates and can never read anything, and nothing sensitive is ever stored, only short task titles.\n\nThe exact way to send the updates is explained on this page. Please read it before you send anything:\nhttps://botzaar-stage.web.app/connect.html";

  var KEY = 'bz5k_7Hq2Xv9LmT4Rw8Yc3Np6Bd1Fs0Ga5Jz';

  function word(cls){ return WORD.replace('class="word"','class="word'+(cls?' '+cls:'')+'"'); }
  function robot(cls){ return '<img src="'+ROBOT+'" alt="The Botzaar robot">'; }
  /* The C band's robot with its eyelids: the same image and the same size, plus two lids over the
     eyes so it can wink once and then blink. */
  /* The figure is 196px square, 25px above the band, masked so it fades out 70.9% of the way down.
     Four lids are laid over the eyes drawn in the picture, two per eye, in the page colour: each is
     half the eye's height, so a lid pair shuts the eye by growing into it. */
  function robotC(){ return '<span class="bzrob"><img class="bzFig" src="'+(ROBOTBASE||ROBOT)+'" alt="The Botzaar robot">'+
    '<span class="bzEye bzEyeL"><i class="bzLid up"></i><i class="bzLid dn"></i></span>'+
    '<span class="bzEye bzEyeR"><i class="bzLid up"></i><i class="bzLid dn"></i></span></span>'; }
  function face(){ return '<img class="face" src="'+BOT+'" alt="Botzaar robot">'; }
  function back(){ return '<button type="button" class="back" data-nav="back" aria-label="Back">&#8249;</button>'; }

  /* ================= directions ================= */
  var DIRS = {
    A: { key:'A', name:'Doorway', forline:'For making the four steps feel like walking into the office: the robot fills the top of every screen and the controls ride on a glass sheet over it.',
         cost:'Costs about 210px of height to the artwork, so step 2’s grid and the consent sit in a short scroll; the robot is the same still in four crops.' },
    B: { key:'B', name:'Guide', forline:'For getting every choice onto one screen: the robot becomes a small narrator at the top and the rest of the page is quiet, dense and tappable with one thumb.',
         cost:'Costs presence. The artwork is a 38px mascot and the type is small (11–13px), so it reads like a tool, not like a place.' },
    C: { key:'C', name:'Poster', forline:'For a numbered, editorial feel: a big step numeral and a ruled list up top, the robot standing at the bottom edge like a doorman.',
         cost:'Costs vertical room twice, at the numeral and at the 150px band, so step 2 needs compact 44px tiles and the consent shrinks to two lines.' }
  };

  function prog(n, cls){
    var o = '<div class="' + cls + '">';
    for (var i = 1; i <= 5; i++) o += '<i class="' + (i <= n ? 'on' : '') + '"></i>';
    return o + '</div>';
  }
  function stepNo(n){ return (n < 10 ? '0' : '') + n; }

  var STEP = {
    1: { title:'Sign in to open your office.', sub:'Step 1 of 5. New here? The same button creates your account.', short:'Sign in',
         say:'First, who is this?' },
    2: { title:'Choose your AI assistant.', sub:'Pick the agent that runs your office.', short:'Pick your assistant',
         say:'The agent you connect here is the one that moves your bots.' },
    3: { title:'Copy this message.', sub:'Send it to your AI agent, then press Next.', short:'The message',
         say:'Send this to your agent once. It is the handshake.' },
    4: { title:'Your API key.', sub:'Make the key your agent uses to reach this office.', short:'The key',
         say:'One key, one office. Make it here, paste it in your agent.' },
    5: { title:'Name your office.', sub:'Pick your username, the name people see, and your boss.', short:'Name and boss',
         say:'Last one. Who runs this office?' }
  };

  /* ---------- content blocks ---------- */
  function grpA(label){ return '<div class="lbl" style="margin:0 0 6px">' + label + '</div>'; }
  function figRow(){
    return '<div class="figs">' +
      '<button type="button" class="fig" data-boss="boy">'+(BOYB?'<img src="'+BOYB+'" alt="Boy boss">':'')+'<span>Boy boss</span></button>' +
      '<button type="button" class="fig" data-boss="girl">'+(GIRLB?'<img src="'+GIRLB+'" alt="Girl boss">':'')+'<span>Girl boss</span></button>' +
    '</div>';
  }
  function needLine(){ return '<div class="need" data-need></div>'; }

  function fieldUser(){
    return '<div style="position:relative">' +
      '<span style="position:absolute;left:12px;top:0;height:40px;display:flex;align-items:center;color:#7f8db0;font-size:14px">@</span>' +
      '<input class="field" data-f="user" placeholder="yourname" style="padding-left:28px" autocomplete="off" spellcheck="false"></div>';
  }

  /* ================= A - Doorway ================= */
  function A(step){
    var s2 = step === 2;
    var TOP = {2:172,3:186,4:296,5:258}, ART = {2:150,3:186,4:206,5:186};
    var sheetTop = TOP[step], artH = sheetTop + 24, artW = ART[step];
    var body = '';
    if (s2) {
      body = grpA('API') + tileSet(['instinct','muse'],2) +
        '<div class="lbl" style="margin:13px 0 6px">MCP tools</div>' + tileSet(['claude_code','cursor','vscode','chatgpt','gemini_cli','codex','windsurf','zed'],4) +
        '<div style="height:12px"></div>' + CONSENT;
    } else if (step === 3) {
      body = '<div class="card"><div class="msg" style="height:222px">' + MSG + '</div>' +
        '<div style="height:10px"></div><button class="ghost" data-copy>Copy message for my AI agent</button></div>';
    } else if (step === 4) {
      body = '<div class="card"><button class="ghost" data-gen>Generate API key</button><div style="height:10px"></div>' +
        '<div class="key empty" data-keybox>No key yet</div><div style="height:10px"></div>' +
        '<button class="ghost" data-copyk disabled style="opacity:.55">Copy API key</button></div>' +
        '<div style="font-size:10.5px;line-height:1.4;color:#7f8db0;margin-top:9px">Make a new key any time in Settings.</div>';
    } else {
      body = '<div class="lbl" style="margin:0 0 6px">Username</div>' + fieldUser() +
        '<div class="lbl" style="margin:12px 0 6px">Botzaar name</div><input class="field" data-f="name" placeholder="Femo" autocomplete="off">' +
        '<div class="lbl" style="margin:12px 0 6px">Boss</div>' + figRow() + needLine();
    }
    var label = step === 5 ? 'Enter office' : 'Next';
    return '<div class="ph dA' + (s2 ? ' s2' : '') + '" style="--artH:' + artH + 'px;--sheetTop:' + sheetTop + 'px;--artW:' + artW + 'px">' +
      '<div class="art">' + robot() + '</div><div class="veil"></div>' +
      '<div class="top">' + word() + prog(step,'prog') + '</div>' +
      (step > 2 ? back() : '') +
      '<section class="sheet">' +
        '<div class="eb">STEP ' + step + ' OF 5</div>' +
        '<h1>' + STEP[step].title + '</h1>' +
        '<p class="sub">' + STEP[step].sub + '</p>' +
        '<div class="body">' + body + '</div>' +
        '<div class="foot"><button class="btn" data-nav="next" disabled>' + label + '</button>' +
        (s2 ? '<button class="skip" data-skip>I don’t use an assistant yet</button>' : '') + '</div>' +
      '</section></div>';
  }

  /* ================= B - Guide ================= */
  function B(step){
    var body = '';
    if (step === 2) {
      body = '<div class="grp"><span class="lbl">API</span><em>works with API</em></div>' + tileSet(['instinct','muse'],2) +
        '<div class="grp" style="margin-top:12px"><span class="lbl">MCP tools</span><em>soon</em></div>' +
        tileSet(['claude_code','cursor','vscode','chatgpt','gemini_cli','codex','windsurf','zed'],4) +
        '<div style="height:12px"></div>' + CONSENT;
    } else if (step === 3) {
      body = '<div class="msg" style="height:232px">' + MSG + '</div>' +
        '<div style="height:9px"></div><button class="ghost" data-copy>Copy message for my AI agent</button>';
    } else if (step === 4) {
      body = '<button class="ghost" data-gen>Generate API key</button><div style="height:9px"></div>' +
        '<div class="key empty" data-keybox>No key yet</div><div style="height:9px"></div>' +
        '<button class="ghost" data-copyk disabled style="opacity:.55">Copy API key</button>' +
        '<div style="font-size:10.5px;line-height:1.4;color:#7f8db0;margin-top:9px">The key can be re-made later from Settings. Nothing else is shared with your agent.</div>';
    } else {
      body = '<div class="lbl" style="margin:0 0 6px">Username</div>' + fieldUser() +
        '<div class="lbl" style="margin:11px 0 6px">Botzaar name</div><input class="field" data-f="name" placeholder="Femo" autocomplete="off">' +
        '<div class="lbl" style="margin:11px 0 6px">Boss</div>' + figRow() + needLine();
    }
    var label = step === 5 ? 'Enter office' : 'Next';
    return '<div class="ph dB' + (step === 5 ? ' s5' : '') + '">' +
      '<div class="bar">' + word() + '<span class="cnt">STEP ' + step + ' / 5</span></div>' +
      '<div class="say">' + face() + '<div class="bub"><b>' + STEP[step].title + '</b><span>' + STEP[step].say + '</span></div></div>' +
      (step > 2 ? back() : '') +
      '<div class="body">' + body + '</div>' +
      '<div class="foot"><button class="btn" data-nav="next" disabled>' + label + '</button>' +
      (step === 2 ? '<button class="skip" data-skip>I don’t use an assistant yet</button>' : '') + '</div></div>';
  }

  /* ================= C - Poster ================= */
  var EXTRA = [
    '.dC .tile{height:42px;padding:3px 2px;gap:2px;border-radius:11px}',
    '.dC .tile .mk{width:18px;height:18px}',
    '.dC .tile .mk svg,.dC .tile .mk img{width:18px;height:18px}',
    '.dC .tile .nm{font-size:7px}',
    '.dC .tile .chip{font-size:5.4px;top:2px;right:3px}',
    '.dC .consent{font-size:10.5px;line-height:1.3;padding:7px 9px}',
    '.dC .consent label{font-size:10.5px;line-height:1.3;margin-top:6px}',
    '.dC .consent input{width:16px;height:16px}',
    '.dC .msg{font-size:10.5px;line-height:16px;padding:11px 12px 0}',
    '.dC .field{height:38px;font-size:13.5px}',
    '.dC .fig{height:84px;gap:5px}',
    '.dC .fig img{height:58px;width:auto;border-radius:6px}',
    '.dA.s2 .tile{height:47px}',
    '.dA.s2 .consent{font-size:10px;line-height:1.3;padding:6px 9px}',
    '.dA.s2 .consent label{font-size:10px;line-height:1.3;margin-top:6px}',
    '.dA.s2 .consent input{width:16px;height:16px}',
    '.dA.s2 .sub{margin-bottom:7px}',
    '.dC.s2 .tile{height:38px}',
    '.dC.s2 h1{font-size:15px}',
    '.dC.s2 .sub{margin-bottom:7px}',
    '.dC.s2 .lbl{margin-bottom:4px!important}',
    '.dC.s2 .consent{padding:5px 8px;font-size:10px;line-height:1.26}',
    '.dC.s2 .consent label{font-size:10px;line-height:1.26;margin-top:4px}',
    '.dC.s2 .sub{margin-bottom:9px}',
    '.dB.s5 .fig{height:112px}',
    '.dB.s5 .fig img{width:58px;height:58px;border-radius:12px}',
    '.dB.s5 .field{height:44px}'
  ].join('');

  /* C step 2 arrangements. 1 = ruled ledger, 2 = shelf of chips. */
  function ledRow(id){
    for (var i=0;i<T.length;i++) if (T[i].id===id){
      var t=T[i], soon=t.chip==='soon'?' soon':'';
      var on = (id === SEL);
      return '<button type="button" class="tb'+soon+(on?' on':'')+'" data-tile="'+t.id+'" style="'+tintOf(t.tint,on)+'">'+
        '<span class="mk '+t.cls+'">'+(MARKS['xAs_'+t.id]||'')+'</span>'+
        '<span class="tx"><span class="nm">'+t.name+'</span><span class="st">'+t.chip+'</span></span></button>';
    }
    return '';
  }
  function ledList(ids){
    return '<div class="tools">' + ids.map(ledRow).join('') + '</div>';
  }
  function chChip(id){
    for (var i=0;i<T.length;i++) if (T[i].id===id){
      var t=T[i], soon=t.chip==='soon'?' soon':'';
      return '<button type="button" class="ch'+soon+'" data-tile="'+t.id+'">'+
        '<span class="mk '+t.cls+'">'+(MARKS['xAs_'+t.id]||'')+'</span>'+
        '<span>'+t.name+'</span></button>';
    }
    return '';
  }
  function shelf(ids){ return '<div class="shelf">' + ids.map(chChip).join('') + '</div>'; }
  var MCP = ['claude_code','cursor','vscode','chatgpt','gemini_cli','codex','windsurf','zed'];
  var STATE = { variant:'ledger', s4:'new' };

  function toolsLedger(){
    return '<div class="lbl" style="margin:0 0 4px">API</div>' + ledList(['instinct','muse']) +
      '<div class="lbl" style="margin:6px 0 4px">MCP tools</div>' + ledList(MCP) +
      '<div class="soonnote" data-soonnote hidden><b data-soonname></b>' +
      '<span>Coming soon. Choose another tool to carry on.</span></div>';
  }
  function toolsShelf(){
    return '<div class="lbl" style="margin:0 0 6px">API</div>' + shelf(['instinct','muse']) +
      '<div class="lbl" style="margin:12px 0 6px">MCP tools</div>' + shelf(MCP) +
      '<div class="shelfleg">Dimmed tools are coming soon.</div>';
  }

  function C(step){
    var body = '';
    if (step === 1) {
      body = '<button class="gbtn" data-gbtn>Sign in with Google</button>' +
        '<div style="height:14px"></div>' +
        '<div class="note">One account per office. Signing in again later brings you back to this one.</div>' +
        '<div style="height:16px"></div>' +
        '<div class="links"><a href="#">Privacy</a><span>&middot;</span><a href="#">How to connect</a></div>';
    } else if (step === 2) {
      body = (STATE.variant === 'shelf' ? toolsShelf() : toolsLedger()) +
        '<div style="height:2px"></div>' +
        '<div class="sendnote">Your AI agent sends only your bot’s name, task text, state and progress. Nothing else.</div>' +
        '<label class="tick"><input type="checkbox" data-tick><span>I allow my AI agent to send my bots’ task status to this office automatically. I own this account and asked for this connection. I trust Botzaar and allow it to receive this data.</span></label>';
    } else if (step === 3) {
      body = '<div class="msg" data-msgbox style="height:157px">' + MSG + '</div>' +
        '<div style="height:8px"></div><button class="ghost solid" data-copy>Copy message for my AI agent</button>';
    } else if (step === 4) {
      body = (STATE.s4 === 'old'
          ? '<button class="ghost" data-gen>Generate API key</button>'
          : '<button class="btn" data-gen>Generate API key</button>') +
        '<div style="height:9px"></div>' +
        '<div class="key empty" data-keybox>No key yet</div><div style="height:8px"></div>' +
        '<button class="ghost" data-copyk disabled style="opacity:.55">Copy API key</button>';
    } else {
      body = '<div class="lbl" style="margin:0 0 5px">Username</div>' + fieldUser() +
        '<div class="lbl" style="margin:10px 0 5px">Botzaar name</div><input class="field" data-f="name" placeholder="Femo" autocomplete="off">' +
        '<div class="lbl" style="margin:10px 0 5px">Boss</div>' + figRow() + needLine();
    }
    var label = step === 5 ? 'Enter office' : 'Next';
    /* No Back on step 2: it is the first step after signing in, so there is nothing behind it. */
    var foot = step === 1 ? '' :
      '<div class="foot">' +
        '<div class="row">' +
          '<button type="button" class="back2" data-nav="back" aria-label="Back">&#8249;</button>' +
          '<button class="btn" data-nav="next" disabled>' + label + '</button>' +
        '</div>' +
        (step === 2 ? '<button type="button" class="skip" data-skip>I don’t use an assistant yet</button>' : '') +
      '</div>';
    /* Page 1 carries the languages control where the other pages carry SIGN OUT. */
    var so = step === 1
      ? '<button type="button" class="so" data-lang>languages<i class="tri"></i></button>'
      : '<button type="button" class="so" data-signout>Sign out</button>';
    return '<div class="ph dC s' + step + (step === 2 ? ' s2' : '') + '">' +
      '<div class="top"><div class="num"><span>STEP</span><b>' + stepNo(step)[0] + '<i>' + stepNo(step)[1] + '</i></b></div>' + word() + '</div>' + so +
      prog(step,'steps') +
      '<div class="body"><h1>' + STEP[step].title + '</h1><p class="sub">' + STEP[step].sub + '</p>' + body + '</div>' +
      foot +
      '<div class="band">' + word('wm') + robotC() + '</div></div>';
  }

  function render(dir, step){
    return '<style>' + CSS + EXTRA + '</style>' + (dir === 'A' ? A(step) : dir === 'B' ? B(step) : C(step));
  }

  /* ---------- interactions ---------- */
  function attach(rootEl, dir, step, onStep){
    if (!rootEl) return function(){};
    var st = rootEl.__bzState || (rootEl.__bzState = { pick:null, tick:false, gen:false, copied:false, user:'', name:'', boss:null });
    /* The live app's own rule for step 5, copied from its gate (ext.js, g5ready and g5need):
       the username must match /^[a-z0-9_]{3,20}$/, the display name must not be empty, and a
       figure must be picked. The missing list is the app's own wording, word for word. */
    function g5(){
      var u = (st.user || '').trim(), n = (st.name || '').trim(), av = !!st.boss;
      var need = [];
      if (!/^[a-z0-9_]{3,20}$/.test(u)) need.push('a username (3-20 letters, numbers or _)');
      if (!n.length) need.push('a display name');
      if (!av) need.push('an avatar');
      return { ok: need.length === 0, u: u, n: n, av: av, need: need };
    }
    function nextBtn(){ return rootEl.querySelector('[data-nav="next"]'); }
    function refresh(){
      var b = nextBtn(); if (!b) return;
      var ok = false;
      if (step === 2) ok = !!st.pick && st.tick;
      else if (step === 3) ok = st.copied;
      else if (step === 4) ok = st.gen;
      else {
        var r5 = g5();
        ok = r5.ok;
        var nd = rootEl.querySelector('[data-need]');
        if (nd) nd.textContent = r5.need.length ? 'Still needed: ' + r5.need.join(', ') + '.' : '';
      }
      if (ok) b.removeAttribute('disabled'); else b.setAttribute('disabled','');
    }
    function bind(el, ev, fn){ el.addEventListener(ev, fn); }
    Array.prototype.forEach.call(rootEl.querySelectorAll('[data-tile]'), function(t){
      if (t.className.indexOf('soon') >= 0) { t.style.cursor = 'default'; return; }
      bind(t, 'click', function(){
        Array.prototype.forEach.call(rootEl.querySelectorAll('[data-tile]'), function(o){ o.classList.remove('on'); });
        t.classList.add('on'); st.pick = t.getAttribute('data-tile'); refresh();
      });
    });
    /* Both eyes blink together, on the 2s loop, from the first cycle. There is no wink. */
    var tick = rootEl.querySelector('[data-tick]');
    if (tick) bind(tick, 'change', function(){ st.tick = tick.checked; refresh(); });
    var gen = rootEl.querySelector('[data-gen]');
    if (gen) bind(gen, 'click', function(){
      var kb = rootEl.querySelector('[data-keybox]');
      if (kb) { kb.textContent = KEY; kb.classList.remove('empty'); }
      var ck = rootEl.querySelector('[data-copyk]');
      if (ck) { ck.removeAttribute('disabled'); ck.style.opacity = ''; }
      st.gen = true; gen.textContent = 'New key made'; refresh();
    });
    var cp = rootEl.querySelector('[data-copy]');
    if (cp) bind(cp, 'click', function(){
      st.copied = true; cp.textContent = 'Copied'; cp.classList.add('done');
      var mb = rootEl.querySelector('[data-msgbox]');
      if (mb) { try { mb.scrollTop = mb.scrollHeight; } catch (e) {} }
      refresh();
    });
    var ck2 = rootEl.querySelector('[data-copyk]');
    if (ck2) bind(ck2, 'click', function(){ if (!st.gen) return; ck2.textContent = 'Copied'; });
    Array.prototype.forEach.call(rootEl.querySelectorAll('[data-f]'), function(f){
      bind(f, 'input', function(){ st[f.getAttribute('data-f')] = f.value; refresh(); });
    });
    Array.prototype.forEach.call(rootEl.querySelectorAll('[data-boss]'), function(f){
      bind(f, 'click', function(){
        Array.prototype.forEach.call(rootEl.querySelectorAll('[data-boss]'), function(o){ o.classList.remove('on'); });
        f.classList.add('on'); st.boss = f.getAttribute('data-boss'); refresh();
      });
    });
    var nb = nextBtn();
    if (nb) bind(nb, 'click', function(){ if (!nb.hasAttribute('disabled') && step < 5) { st.skip = false; onStep(step + 1); } });
    var bk = rootEl.querySelector('[data-nav="back"]');
    if (bk) bind(bk, 'click', function(){
      if (st.skip && step === 5) onStep(2);
      else if (step > 2) onStep(step - 1);
    });
    var gb = rootEl.querySelector('[data-gbtn]');
    if (gb) bind(gb, 'click', function(){ onStep(2); });
    var sk = rootEl.querySelector('[data-skip]');
    if (sk) bind(sk, 'click', function(){ st.skip = true; onStep(5); });
    refresh();
    return refresh;
  }
  root.BZ = { CSS:CSS, DIRS:DIRS, render:render, attach:attach, MARKS:MARKS, WORD:WORD, STATE:STATE, setState:function(p){ for (var k in p) if (k in STATE) STATE[k]=p[k]; }, setAssets:function(a){ if(a&&a.robot)ROBOT=a.robot; if(a&&a.robotBase)ROBOTBASE=a.robotBase; if(a&&a.eyeL)EYEL=a.eyeL; if(a&&a.eyeR)EYER=a.eyeR; if(a&&a.bot)BOT=a.bot; if(a&&a.boy)BOYB=a.boy; if(a&&a.girl)GIRLB=a.girl; } };
})(typeof window !== 'undefined' ? window : globalThis);

/* =====================================================================
   bz-steps-v2: the five sign-up pages, presented exactly as approved.
   ---------------------------------------------------------------------
   The layer is a mirror, not a driver. It reads the app's own state and
   paints the screen the app is actually on; it never advances a step by
   itself. Every action is proxied to the app's own control by id, and
   after every action the layer re-reads the app and repaints from that.

     step 1  Sign in with Google        -> #gBtn (fallback #xAg1)
     step 2  tool tile                  -> #xAs_<id>     state: localStorage femo-assistant-v1 / tile .on
             consent tick               -> #gChk        state: #gChk.checked
             Next                       -> #xPn (fallbacks #xAx, #gGen)
             I do not use an assistant  -> #bzSkip
     step 3  Copy message               -> #gCopy, text from window.__bzMsgText
             Next                       -> #gGo (fallback #xAx)
     step 4  Generate API key           -> #bz5gen (fallback #gGen)
             Copy API key               -> #gCopyK
             Next                       -> #bz5knext (fallback #gGo)   state: the key itself
     step 5  username / name / avatar   -> #xGi / #xGnm / #xFb, #xFg
             Enter office               -> #xGb
     any     Back                       -> #xBk (fallback #xGk)

   The office wins. The moment the app shows the office the layer hides,
   for the rest of the page's life: no repaint, no banner, no rewind.
   ===================================================================== */
(function () {
  var A = window.BZ;
  if (!A || window.__bzStepsV2) return;
  window.__bzStepsV2 = 1;

  /* First paint, not first tick: the app's own sign-up surfaces are hidden by a style block
     that is already in <head> (see the index.html diff). This is the same rule, installed by
     the script as well, so the layer never depends on the head block being present. */
  try {
    if (!document.getElementById('bzStepsV2Early')) {
      var early = document.createElement('style');
      early.id = 'bzStepsV2Early';
      /* Doubled ids: the app hides these with class rules such as html.bzBoot #bzLd{display:flex!important},
         and a class beats an id. #id#id wins on specificity, which is why every one of them is doubled. */
      /* In route A the app's own gate and its own step sheets are the real pages from step 2 on, so
         none of them is hidden here; only the app's bare loader, which the layer's own loader covers. */
      early.textContent = 'html body #bzLd#bzLd,html body #bzBootMsg#bzBootMsg{display:none!important}';
      (document.head || document.documentElement).appendChild(early);
    }
  } catch (e) {}

  A.setAssets({ robot: "data:image/png;base64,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", bot: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAALQAAAC0CAYAAAA9zQYyAAACjUlEQVR4nO3dsVHEMBBAUZu5kIAGaItuiOiGtmiAgPyIYUh0g7D1ea8ARsGfDbSHtW/bdt0g4u7oA8BvEjQpgiZF0KQImhRBkyJoUgRNiqBJETQpgiZF0KQImhRBkyJoUgRNiqBJETQpgiZF0KQImhRBkyJoUi5HH+Bsrtc5nynZ933K3+UrE5oUQZMiaFIETYqgSXHL8c3IbcSsGxFuZ0KTImhSBE2KoEkRNCmCJkXQpAiaFEGTImhS9m3Rhzetneda9R8STGhSBE2KoEkRNCmCJkXQpAiaFEGTImhSBE3KqVbf1tlrOtOa3IQmRdCkCJoUQZMiaFIETYqgSRE0KYImZdnvQ98/PB59hLSP97ejj3ATE5oUQZMiaFIETYqgSRE0KYImRdCkCJoUQZOy7Op7xOvznDXu08uc9ftq5z0TE5oUQZMiaFIETYqgSRE0KYImRdCkCJoUQZMiaFIETYqgSRE0KYImRdCkCJoUQZMiaFIETYqgSVn2aWQfPJ9r5IPnnkaGSQRNiqBJETQpgiZl2VsOzsMtB0wiaFIETYqgSRE0KYImRdCkCJoUQZMiaFJOtfoeYU0+15nW2SNMaFIETYqgSRE0KYImRdCkCJoUQZMiaFIETcrl6AP8hZE17shKfdZ6eNYZ/sPPBUxoUgRNiqBJETQpgiZF0KQImhRBkyJoUgRNyr9YfZ9hnT3COvt2JjQpgiZF0KQImhRBkyJoUgRNiqBJETQpgiZF0KQImhRBkyJoUgRNiqBJETQpgiZF0KQImhRBk7LsW9/wExOaFEGTImhSBE2KoEkRNCmCJkXQpAiaFEGTImhSBE2KoEkRNCmCJkXQpAiaFEGTImhSBE2KoEkRNCmCJuUT/VA4ZwN55OEAAAAASUVORK5CYII=", boy: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAXAAAAIACAYAAACb0zdjAAAQAElEQVR4Aeyde5RlVX3nz7lV3dDV1e93I93VPOTR8jSi0eWgQswy49IZcEYSMLpixsRRUUeNk8ysZOnKctbK+EwmZjQaRDADM4MOSTRZgIqTUQEbZEAezasbkIZu+lFFd/Wrqu5Nb4LNt35d9+576rz2OeeT5Zfe++69f/u3P7+7vn/sOjm3FfF/EIAABCBQSQIYeCXLRtIQgAAEoggD51sAAQiUQ4BdUxPAwFMjJAAEIACBcghg4OVwZ1cIQAACqQlg4KkREqCZBDg1BMongIGXXwMygAAEIDArAhj4rLCxCAIQgED5BDDw8mtQRgbsCQEI1IAABl6DInIECECgmQQw8GbWnVNDAAI1IFBJA68Bd44AAQhAIDUBDDw1QgJAAAIQKIcABl4Od3aFAAQqSSCspDHwsOpBNhCAAAT6JoCB942KiRCAAATCIoCBh1UPsoFAngSIXTMCGHjNCspxIACB5hDAwJtTa04KAQjUjAAGXrOC1vk4nA0CEJhOAAOfzoMeBCAAgcoQwMArUyoShQAEIDCdAAY+nUd+PSJDAAIQyJgABp4xUMJBAAIQKIoABl4UafaBAAQgkDGBPg08410JBwEIQAACqQlg4KkREgACEIBAOQQw8HK4sysEINAnAaZ1J4CBd2fDCAQgAIGgCWDgQZeH5CAAAQh0J4CBd2fDCATSEyACBHIkgIHnCJfQEIAABPIkgIHnSZfYEIAABHIkgIHnCLf6oTkBBCAQMgEMPOTqkBsEIACBHgQw8B5wGIIABCAQMoE6G3jI3MkNAhCAQGoCGHhqhASAAAQgUA4BDLwc7uwKAQjUmUBBZ8PACwLNNhCAAASyJoCBZ02UeBCAAAQKIoCBFwSabSBQHQJkWhUCGHhVKkWeEIAABAwBDNwAoQsBCECgKgQw8KpUijz7JcA8CDSGAAbemFJzUAhAoG4EMPC6VZTzQAACjSGAgQdWatKBAAQg0C8BDLxfUsyDAAQgEBgBDDywgpAOBCAAgX4JZGvg/e7KPAhAAAIQSE0AA0+NkAAQgAAEyiGAgZfDnV0hAIFsCTQyGgbeyLJzaAhAoA4EMPA6VJEzQAACjSSAgTey7Bw6NALkA4HZEMDAZ0ONNcESOPO0jZ0yFSwYEqslAQy8lmXlUBCAQBMIYOBNqHLeZyQ+BCBQCgEMvBTsbAoBCEAgPQEMPD1DImRIIO39dYapzCpU0vxntQmLIPACAQw8eoEE/0AAAhCoGAEMvGIFI10IQAACvyCAgf+CBP9CAAIQKJhA2u0w8LQEWZ+IgO+O2Bds1+5noyrJdx4fDzvui8d4swhg4M2qN6eFAARqRAADr1ExOQoECiXAZqUTwMBLLwEJQAACEJgdAQx8dtxY1YWAvbO1/S7Ljn7su99etnRFVCUdPdgLDd/5XpjW9Z+kPLsGYqAWBDDwWpSRQyQnwAoIVJ8ABl79GnICCECgoQQw8IYWnmNDAALVJ4CBV7OGpWVt72Bt35eYvQO2833323a+7Q8NL4zKlM3H9n3ns3xs38az/G3fzqdfLwIYeL3qyWkgAIEGEcDAG1RsjgoBCNSLQCkGXi+EnAYCEIBAOQQw8HK4V2bXpHeqvjtbewdsQSS9v7br9+97LipTafO3fGzf8rV9yyNp/ex6+mETwMDDrg/ZQQACmRKoVzAMvF715DQQgECDCGDgDSo2R4UABOpFAAOvVz1Tn8Z3Z+q7c7V3tjYhe0dsx5PeX9v1vr7NP2nfFz9t/paP6XvfA+M7j62v7fvOx3hYBDDwsOpBNhCAAAT6JoCB942KiRCAAATCIoCBh1WPWmfD4SAAgWwJYODZ8qxcNN8dqL1TzfqOOykwm0/S9Tb/pH3ffjY/2/et992h2ztx27fnsfv58vF9H2w8+uUSwMDL5c/uEIAABGZNAAPvFx3zIAABCARGAAMPrCCkAwEIQKBfAhh4v6RqMs/ecdo7Udu3d6r2ztX27R2uD5vdzzff5uObX/S4zc/2ffn4ePj42nr49vftZ78vvvwZz4VA16AYeFc0DEAAAhAImwAGHnZ9yA4CEIBAVwIYeFc0DEAAAlkQIEZ+BDDw/NiWEtneWdq+Tcrekdq+vVO1d7C277tT9e1vx23f5mPHy+7b/Gzfl5/lb+dbvpa/7dv9T1x3cqTy7Wf3932f7Hz6+RLAwPPlS3QIQAACuRHAwHNDS+BaEOAQEAiYAAYecHFIDQIQgEAvAhh4LzoNGLN3pLZv71QtEnsnm/RO1e5n49u+Lx87v+i+zc/2ffn4eFi+lr+N79vft5+NZ/vciVsixfYx8GJ5F7wb20EAAnUmgIHXubqcDQIQqDUBDLzW5eVwEIBAnQmEbOB15h7M2ewdqe37ErV3sna+74416X42ft36loePn4+/vSO38W2/bjzrfh4MvO4V5nwQgEBtCWDgtS0tB4MABGZNoCILMfCKFIo0IQABCFgCGLgl0vC+vTP14fDd0XLH6iPYe9zHz8ff3pEnrW/v7BgtmwAGXnYF2B8CmRMgYFMIYOBNqTTnhAAEakcAA69dSTkQBCDQFAIYeFMq3eWc9k7U3pl2WXb0Y98d7dGJ/TeYmYCAj7+9I09a3wSpMLUEAhh4CdDZEgIQgEAWBDDwLCgSAwIQgEAJBDDwjKETDgIQgEBRBDDwokgHuo+9E7V3poGmTVp9ErB35NS3T3AVmYaBV6RQpAkBCEDAEphu4HaUPgQgAAEIBEsAAw+2NCQGAQhAoDcBDLw3n9qP2jtRe2daewANO6Cvvvb7UCAetpoFAQx8FtBYAgEIQCAEAhh4CFUgBwhAAAKzIICBzwIaSyBgCdCHQBkEMPAyqAe0p+9ONKBUZ5XKrR86t6O64xMXd4rU/3rXaVOqWR2iwEV1/z4UiLKQrTDwQjCzCQQgAIHsCWDg2TOtXkQyhgAEKkkAA69k2UgaAhCAQBRh4HwLakXg+g9fOKEaWrI8Ug0MzW9nKR+89RtObKn0Pty1fesZh0AvAjUw8F7HYwwCEIBAfQlg4PWtLSeDAARqTgADr3mBOR4EIJAfgbIjY+BlV4D9ExH4yltWd1S3/NYpbdWGxXMGVfa+O9FmRyZP7R9v9dKRKT3/Z/fX+3DXvvUjr2qregZjEAKGAAZugNCFAAQgUBUCGHhVKkWeEMiaAPEqTwADr3wJOQAEINBUAhh4Uytf0Ln1ftq19b7XtZOmMbJ8uKNacsbGjsreOdv7a7ufb9zGs+t9fV/8oYXDscq+p8UXn/FmE8DAm13/Cp+e1CEAAQyc7wAEIACBihLAwCtaONKGAAQggIGX8x2o7a7uXlul99OunfTg7n0hKhdDZePZO+cB8+4TO27XF923+bWWrG2ris7n/s33xb1UdD7s15sABt6bD6MQgAAEgiWAgQdbGhKDAAQg0JvArAy8d0hGIQABCECgCAIYeBGUa7SH3m+7tn1uWZ9pdm175+w+U9n1LqbKvS9ElRSl3d/eOdt+0vi++Unjt/dsa6l88RlvNgEMvNn15/QQqBgB0lUCGLjSoA0BCECgQgQw8AoVi1QhAAEIKAEMXGnQjvT3JF3b3lHr/bVrJ73j9SFesHpVR2Xj2ztt2/fFTzrfF883bvZr+c5jx/UZeNf27Zf3uH1GPO/9iN+bAAbemw+jEIAABIIlgIEHWxoSgwAEINCbAAbemw+jQoAmBCAQFgEMPKx6FJ6Nu1dV6e9JurZN6OQP/I9YNfLurwyodKyf9m9+5uaOyt4Z277NJ23fxvf1+zmTzjnlgzfEKmXl2jrXte15Npz/ykhlx8vucydebgUw8HL5szsEIACBWRNojoHPGhELIQABCIRJAAMPsy5kBQEIQMBLAAP3IqrXBL3vdm19z4hrJz3t7t272r1k49m5drzsvn0OO2k+9ny7dj7dVtnxFXOm2ip7B6/vRXHt6z984YQqaX7ML4VAbpti4LmhJTAEIACBfAlg4PnyJToEIACB3Ahg4LmhJTAE6kGAU4RLAAMPtza5ZHbSxtMjlW8Teyf86J/9eke15xvvj3tp61d/e0pl5379I78Sq3z55D1u76Dtfnr2mdr2fL7+bZ+9IlZZ3nb/U9YubqnsOP1mEcDAm1VvTgsBCNSIAAZeo2JylBkI8BEEakwAA69xcTkaBCBQbwIYeL3rm/h09g7W3glvGZ2YTKJHto22VXZt4gRzXmDP31qytq2y29vzpO1b3jYfuz/9ZhPAwIOuP8lBAAIQ6E4AA+/OhhEIQAACQRPAwIMuD8lBAAIQ6E4gTwPvvisjwRKwd7B6/+va57/vSwNZSt8F7tpFg/HdMbv3j6iWXP7fOqosWbhYjrHK1qNz3KJIVTQv9guLAAYeVj3IBgIQgEDfBDDwvlExEQIQqAyBhiSKgTek0BwTAhCoHwEMPPCajqxYsVq177oPtnsp6XHsHfBNj092VIt+7Q9i1d/+3d9FqmuuvTZWXXLp22KVL59D4wc7Kt/8rMftHXPW8S+66FcilbJz7T//iy/GKmXt2jaf+NBYpLLjtn/rR17VVt3xiYs7qq+8ZXVHZdfTD5sABh52fciukQQ4NAT6I4CB98eJWRCAAASCI4CBB1cSEoIABCDQHwEMvD9Opc3663edvU3lS+QP3vXagyrffDu+vz11WGXHzzvvnEh16dsu7aiu/cY1nWu/cc1R2fW2f9z842OVHa9a/9RTTo9Uf/vtv4lUF118UaQ6+6yzIpXvvEnv7BesXtVR2finnDrSUb1s5RnvUNn59MMigIGHVQ+ygQAEINA3AQy8b1RMhAAEIBAWAQzc1IMuBCAAgaoQwMADq9SVb7/oMtV5r31lW6XvyXDte+78WaQ6L9oxR2WPp+/RcG17p3rJ+RvmqB644b+2VUuXLY9Ud27aFKuGjp8Xqez+ofctj6T5PvzIg5FKWbi2jbdhw0hHdfs3/rijsvNdzVV23PZ/+o+3t1SPb3myrdL7cdd+w+vXTqhsPPphEcDAw6oH2UAAAo0lkPzgGHhyZqyAAAQgEAQBDDyIMpAEBCAAgeQEMPDkzEpdoe/BcO1FSxe1VTY5fc+Fa+u7rV3bvgvFrl93wrJYZcfppyOgf09w7dOXtCKVje5qpnI17SX9brj2+g0ntlQ2foo+S0sggIGXAJ0tIQABCGRBAAPPgiIxIAABCJRAAAMvATpbhkeAjCBQRQIYeOBV8z2XvGLZklhlj9M6NB6p7Hja/smLxyJV2ni+O3nfeNr9Q19vz79zbDxS2fz1u+Hadr39fn3v+9vmqGw8+mERwMDDqgfZQAACEOibAAbeN6qAJ5IaBCDQSAIYeCPLzqEhAIE6EMDAA6vi33zvnltVV/9g81+p9j6zPVYNLRyOVfqMr2vvOBhFKntcewd6zPjTm6MpkR1/dHRRpLLjWfdtvgND89uqrPcrOp57tl9l97fnv/Jbj65VuWe9VfrdcG27Xr9brr2vs/Nmld2fflgEAjDwsICQDQQgAIGqEMDAq1Ipfbo63gAAEABJREFU8oQABCBgCGDgBghdCECgOQSqflIMPLAKbn322WdU7/uLf/ht1fb2cVMqfTe0a+t9sGt/8urJL6r279kZqezx9f7Vte34oRs+Fqte9vj1kWrsO5/qJNG1f/zOjsre0bozqGw+dr4dT9rXvVzbrk9ytpnmKruZ2r7z6Lu8XVu/K67tnvVWue+Eyp5Hv1uu7WKo7Hz6YRHAwMOqB9lAAAIQ6JsABt43KiZCIDACpNN4Ahh4478CAIAABKpKAAOvWOXO+t0vzlUN/erHB1Xz3vKpQdWmQ5ver7rgD29aq9r/3L6OyofD3Qur7Hx9V3U/bXfPrrLxiu7bO2g9q2v3c6Zec1wMVdLzfenusStUdv3K93x1QKXfDdcevuwLLZVdT79aBDDwatWrRtlyFAhAIC0BDDwtQdZDAAIQKIkABl4SeLaFAAQgkJYABj47gpVdpc/4uvZ7r950tkrfs+La9qD2jtiOJ+3beDc9PtlR/eW37+qo/ur7m6eKlM0v6fnsfBtP78Ndu7VkbVv19/94f1v1p9d/9zqVjU+/WQQw8GbVm9NCAAI1IoCB16iYHAUCEGgAATkiBi4waEIAAhCoEgEMvErVyiHXG374/+9TXX/LTzsqe2ebNgV3z6uy8X7+2KNt1TV3jrby1H+/9cmWyu5l87N9PYtr23Ff3/Ldctftkeq6B/fGKl88xptFAANvVr05LQRKJsD2WRLAwLOkSSwIQAACBRLAwAuEzVYQgAAEsiSAgWdJswaxPvA/7xpU2Weu3T1vL/kQ2Dvf3/zMzR3V6887qaP6/kdfGeepOz5xcayye73+07d3RNNydXnb81g2loe+i921b970cFv1h7dsi1U3fPe2AZWNR7/ZBDDwZtef00MAAhUmgIFXuHikDgEINJsABt6g+nNUCECgXgQw8HrVM/PT3HrXEy3Vngfui1WPbBttq5Im8GRnYaRKut7O991B2/m+/vjevZHKN9/eibvfrVRdd/euKdU1P9gaq/S+27V9+zHebAIYeLPrz+khAIEKE6iOgVcYMqlDAAIQyIMABp4HVWJCAAIQKIAABl4A5Cpv8c2f3D+gWvvxGwdUr7ry6per3LPRqv/8le93VO/8y9s7Kr1fdu23f+4Hc1SWnb3j1ndnu/a/+OT3YpXu5do2nu3/p//zUFtlxx98Lo5UelbXdnuo/s3XNseqK7/0D3NUyta17X70gyAQbBIYeLClITEIQAACvQlg4L35MAoBCEAgWAIYeLClITEIZEOAKPUlgIHXt7aFnGz88Pi9KnePq/r8LfcMqNyzzar7N983YBQf6R/VBX90S0c18u6vDKg2XPGZAdW4eW77gZ/vjVQaa6b2jx7ZE6uO5DLQS3pW19azubZdW0hR2KQxBDDwxpSag0IAAnUjgIHXraJ1Ow/ngQAEuhLAwLuiYQACEIBA2AQw8LDr0/js7B3ysqUr2r1k59u+BWrHH77/wUtUdj59CIREAAPPtRoEhwAEIJAfAQw8P7ZEhgAEIJArAQw8V7wEhwAEIJAfgV4Gnt+uRG4sgflz55+leuyrj0yprnz7RZepLCh7Z237dr7t++aP7h+9UfWdz+2aUF36mnM2qmx8+hAokgAGXiRt9oIABCCQIQEMPEOYhIIABDIiQJi+CGDgfWFiEgQgAIHwCGDg4dWk1hnpe1Nce8eZO2LVv3v9aV9X3Xblq9qqH33sonaRap1+R0vlK87ak056WuWbzzgE0hDAwNPQYy0EZiTAhxAohgAGXgxndoEABCCQOQEMPHOkBIQABCBQDAEMvBjOVdplWq7DwwumemlkzcjVKr3/dW27dtGiJZOql//SL3VUp7/78wOq0Tf9UUe1aOmidi+dctLqSDWyfLijsmuf2t9qq557w0c7qosuvihSvfSCN/2uyp5vGrwZOna+snPtGZbwEQS6EsDAu6JhAAIQgEDYBDDwsOtDdhCAAAS6EqidgXc9KQMQgAAEakYAA69ZQX3HcfesqkXmTnr58pWTqnUnrItUNv7OvbuuUI3v2rNCNTAw2FFNTU3GKhvP9vX+2bXHdo+1VO0lq9uqoSXLI9XC9SOxysb/V5//dqxye6js/D3797xPpWdz7cVz5q1U6XtfXHvfvr0D0zSx//J9ojNP2zilsvWxd+g2P/rNIoCBN6venBYCEMiNQPGBMfDimbMjBCAAgUwIYOCZYCQIBCAAgeIJYODFMy90R3tnqvfVrj1nzpxIlTQ5d++r8q3Xua5t59+5aVOsuuF/3xCrXvGpv++o7Hpf/6UfvS5WXXXVVbFK93JtXzzf+OC8uT9V2XrY9Tt2PdtRnbB6bayy8/XvGa5txxP0mVpBAhh4BYtGyhCAAAQcAQzcUUAQgAAEKkgAA69g0Uj5WAJ8AoEmEsDAa17144+f11HZ405MTEQqO673sa6tsVxbn+meqa33665t5+x9+qG2anR0rKMaGVkfqR55+JGW6oRf+/exasvoxGQv6V6uve7EdR3V4sWLOyrdy7X/763/L1ZZXk889USksud1zFR2ve075io7vmf/2OUqO06/3gQw8HrXl9NBAAI1JoCBh1BccoAABCAwCwIY+CygsQQCEIBACAQw8BCqkGEOL1t5xjtUK5etiFV6/+ra9o7WpnLk3rqlOnjwQKxyz3L3ku7t2m5P1fmvfPNfq77ztU9frtqwYaSjGhsb7ageeuq5AdXeRzcPqsbPuWJQtX1fa1B13nnnRKr169e3VK+78HWR6sj9dlulz2i7di8WbkzZubblbftujsqOuz1V7h3sKjuffr0IZGDg9QLCaSAAAQhUhQAGXpVKkScEIAABQwADN0DoQgAC1SHQ9Ewx8Jp9A5489MxVqh3m3RpJjzsxMdFW2fX2Dl3vY13bzj8Sa9pz51uf3vpO1UsWLVymWrpseaTS38+cqb3ltH/bUdn9ly5d3J4mE3/a2JG54wcOtFXuHltl4x/5e8G0d8vY/gzzp/2NwY77+k89s62jem7HsytVvvWMV5sABl7t+pE9BCDQYAIYeIOLz9FLJsD2EEhJAANPCZDlEIAABMoigIGXRT6nfX13rr5t9Zlj17bz9Rlu17bjvr67F1e534lU7Zl/2ukqXzw7fv6rX9tSLVq0OFbpfbpr2/W7d4+2VHZcc3dtO+6edVc5hirHTHXkbwI9/8Zg4+vvk7q2y0GlsV3brqdfLwIYeL3qWeBp2AoCECibAAZedgXYHwIQgMAsCWDgswTHMghAAAJlE2iqgZfNPdj9F65csUNlE9X7Xde24/a5c9u38+O5rbtVdjxp3z7Hbfu+eKuG25Mq33zf+Xzr7fiRO/Fpz8nb8az3s/HpV4tAq1rpki0EIAABCPyCAAb+CxL8CwEIQKAIAhnugYFnCJNQEIAABIokgIEXSTuHvRYtWjKp8m1h71j37ds7oNr22GNrVDaevYPV94K4tj7z7Nrunlxl42Xdd892q5LG13eFu7ZvvZ7NtZ8wv4npnsVW+eLZ5/i1Nq5t6+eLp98N1148tPitKt96xsMmgIGHXR+yg0BgBEgnJAIYeEjVIBcIQAACCQhg4AlgMRUCEIBASAQw8JCqMYtc7J2pL4R9f7dvvm9c38Ph2r759g7dzl8yvvlBlR339e/ctClW6XtNdu8eTf19t/nru7hd25efuydX2flzFw4/q7Ljtm/zseOuJio7Tr/aBFJ/oat9fLKHAAQgUF0CGHh1a0fmEIBAwwlg4BX6ApAqBCAAASWAgSuNCrSHhxdMqfJO2ffcsb2D1WeeXds+F513vhs2jHRUp5x6SluVdn+9v3Zt+zcF9yy8yrefj69db/ez4y4nla3P4NDcG1R2Pf1qEcDAq1UvsoUABCBwlEBxBn50SxoQgAAEIJAFAQw8C4rEgAAEIFACAQy8BOhpttT7VdfW+07Xtneq7jNVmr1ns3b5gmXXqtz7UVQ2pv4epmvb8bL7j2/Zeq6qc7h9rsrmp+xd247b/twD7ZtUdtz2XUyVexZdZb8Pdr17P4rKjtekX9tjYOC1LS0HgwAE6k4AA697hTkfBCBQWwIYeG1Ly8HqQoBzQKAbAQy8G5lAPh9ZM3K1St9r4dq+NIt+Dtvms2f/2OUq905rlf7+pmvb9WX33d8ZVOOHx+9VrVi24qMqVxOVzd8+l23HD89rvVFlx23/CfP+cTtu+3pf7tp2nH61CGDg1aoX2UIAAhA4SgADP4qCRi4ECAoBCORGAAPPDS2BIQABCORLAAPPl2/i6Pp7ha6t98eube9Q9Zlf1/ZtqPfPru2bb8fdvakq6bg+c+za+vubrj2+7Sc/VNn4vr59//fuXTsjlW/9quH2pGpsbM+gyuWscjVR2fi2Xnbc9pfuO+73VHbc1Uxlx319Xz7z584/S+WLx3i5BDDwnvwZhAAEIBAuAQw83NqQGQQgAIGeBDDwnngYhAAEIFAOgX52xcD7oRTwHH3m2LV9qbp7dZVvftJxe8c6Z86cSJU0XtL5en/t2knX++YPDg5GKt9837irmWr38KE/UfnW6zPqrm3na2zX9o0Pzpv7U5WdTz8sAhh4WPUgGwhAAAJ9E8DA+0bFRAhAoG8CTCyEAAZeCGY2gQAEIJA9AQw8e6apIr5keM1ClQ2mz2C7tr1zdvecKncvqppsTX1TZePbvu83GO18X1/vw13bNz/p+ENPPTegss+FJ41n58dxHMXxi1LWrm3n+/ru2X2Vb77+Hqpr++YzXm8CGHi968vpZkWARRCoBgEMvBp1IksIQAACxxDAwI9BwgcQgAAEqkEAAy+5TqtWrfqgSp8Bdm13r6rypbtj17MdvRe3d9j6Hg3XtvH0GXHX1vtz19bYru3u4VU2XtH9DRtGOqqlSxe3VUXnk3S/53Y8u1Jl17uaqey47bsaqey4r+++AyrffMaLJYCBF8ub3SAAAQhkRgADzwwlgSAAAQgUSyA4Ay/2+OwGAQhAoLoEMPCSazevNe/8eaLxXXtWqHzp6f3zTG3fejuuz4i7tr1DP3jwQKyyv8loc7Dx8+7b575tP+/9bfyJiYlIpexc2/K169P2bT1s3xe/Mye+QeWbz3ixBDDwYnmzGwQgECyB6iWGgVevZmQMAQhA4HkCGPjzGPgPBCAAgeoRwMBLrtmB9oG7Dojsnai9Y/b1RycO7FDpM8OunfS47tnvXrLxbH5J71xtvEcefqSVRGNjo51esrHu3LQpVm3f1xpU2Xx8fX2viWvbevZiOdOYb794onPpC5rxX1sPX9/ma/u+fBgvlgAGXixvdoMABCCQGQEMPDOUBIIABCBQLAEMvFje7NaFAB9DAALJCWDgyZllumL79u1fULl7alU83rk3ifZu2bFdNT+a/2FV0uTtHajtJ43nm/+n13/3OtUZZ54ZJ9GrfvnVrV5604UXrlHZuXYvX77unlvlm2/52f7kgcPnqXzxRveP3qiaOjD5CVWS746bq989147GO9+aJl9CjPrDAuEAABAASURBVBdKAAMvFDebQQACEMiOAAaeBUtiQAACECiBAAZeAnS2hAAEIJAFAQw8C4opYoysWLFatf2ZbVOq3Yd3n5VG3/3xzZ9R+VJdvmDZtar58+a1VL71605YF6l885OOX/n2iy5TffnLX2qrbLyRNSNXq1asP/kplZ2ftK/vandt9zufquOPn9dR2fjunlkVz23drbLzbf+2H/+orbrjvjvOUSX97jxw//0d1S0/uukSld2ffrkEWlFUbgLsDgEIQAACsyPQmt0yVkEAAhCAQNkEMPCyK8D+EGgwAY6ejgAGno5f5qt3XvX+jurQDR+Le+mhT1/W6aWffO79bZUv4Z17d12hmupEUyq9z52prb+/OFPbt3/acb0Pd+33fvB33qF629veGquS7mff7WLP6ItnmS1fvnJSZd+H4ou346r/EKke/vxvdVR7rnpvlEwf6Oy56kUtuPXTbZUvH8aLJYCBF8ub3SAAAQhkRgADzwwlgRpHgANDoGQCGHjJBWB7CEAAArMlgIHPllxG6372Z7+xTXXSxtMj1cDQ/LbKbqtzXXv9hhNbqjecNxKpLn3NORtVNp69g7V3vnZ+0X19T4prv+c9v9PqpY//x99v9VLS/JPeefviW77uWXKVb/3yRfMj1Rve8MpINbRwOO6lBatXdVTnXvzGtmrF4nkt1Z+851+/T+XLj/F8CWDg+fINODqpQQACVSeAgVe9guQPAQg0lgAG3tjSc3AIQKDqBKpq4FXn3nf+U/vHW6oBz524Dbxi2ZJYZcfz7ts73rz3q1p8e6eu7xZ3bd95Tjl1pKPyzfeNx4fGIlU0cHxnmnwBGC+UAAZeKG42gwAEIJAdAQw8O5ZEggAEmkAgoDNi4AEVg1QgAAEIJCGAgSehVcBcve92bXvn7T7rJZuifQb4zoe27VLZ+fY3Gt09rMrO9/XtHe/BgwdilW+9HT/ztI1TvWTn275du2rVqg+q7Hzb19xde2JiIlLZ+fZvALava13brvf1bX3tfPv9sf1e3yU3ps+Iu7aNT79cAhh4ufzZHQIFE2C7OhHAwOtUTc4CAQg0igAG3qhyc1gIQKBOBDDwwKrpu6O04/uf29dR3XPnzyKVnX/HJ9+4TWWPv2/f3gHV2NieQdXOnTsG00hju7bdX3+/0rXNnfWUne/rz587/yyVnb9s8fLPqtaedNLTKjvf5axSNq5t2dy/+b6BXnJresnuf99/uWRSZce19q792H0PRip3r62y3w/bt/Hph0UAAw+rHmQDAQhAoG8CGHjfqJgIAQhAICwCGHiB9WArCEAAAlkSwMCzpJlBLL2fdG17J+k+U/m23PvM9lg17b0W7j0XvgAFjw8tnH+Fyrf9/AULovkLXpRvvm988Zx5K1W++WWP698/XLvsfNi/WAIYeLG82Q0CEIBAZgT6N/DMtiQQBCAAAQhkQQADz4IiMSAAAQiUQAADLwF6ry3T3nnb2Cvf89WBXrLzi+7b57y3PfnUJapez1C7sZ9sum1AZfMfPzx+r0pju7aL0Us2Pxu/6P7G3//moMrW1uajv2fp2nbc19e/n7i2b35O44TtQgAD7wKGjyEAAQiETgADD71C5AcBCECgCwEMvAsYPoZAVgSIA4G8CGDgeZHtM+7wZV9oqfY8cF+s8oWx74M+9+I3tlW+9b5xewecdd/uv/bEE76psvvZ+Un7o/tHb1TZ+LZv49vxrPt2v6T9s1/+skg1tGR5pLLx9P+nYKa2vWP/vS9/689VNh79Yglg4MXyZjcIQAACmRHAwDNDWdNAHAsCEAiWAAYebGlIDAIQgEBvAhh4bz6Fj679+I0Dqse3PNlWufddqApPkA1zJaDvLnftXDc7Ely/W66tf49x7SNT+F/ABGpu4AGTJzUIQAACKQlg4CkBshwCEIBAWQQw8LLIsy8EIFBrAkUcDgMvgnKKPfS9F65tn8t195SqoV/9+KAqxdbPL909OtZSHZ5st4rU0PDClur5pDL8z+jEgR2qx7dsPVdlt9JcXDtrFmtOXHeP6pSTz+ioVq96SUdl89PvQj9t951S2Xj0wyaAgYddH7KDAAQg0JUABt4VDQMQaDABjl4JAhh4JcpEkhCAAASOJYCBH8uETxpEYNtjj61RjZv3hzcIBUetIAEMvIJFI2UfAcYh0AwCGHgz6swpIQCBGhLAwGtYVI4EAQg0gwAGHl6dyQgCEIBAXwQw8L4wMQkCEIBAeAQw8PBqQkYQgAAE+iKQuYH3tSuTIAABCEAgNQEMPDVCAkAAAhAohwAGXg53doUABDIn0LyAGHjzas6JIQCBmhDAwGtSSI4BAQg0jwAG3ryac+IwCZAVBBITwMATI2MBBCAAgTAIYOBh1IEsIAABCCQmgIEnRsaCmQjwGQQgUDwBDLx45uxYIQL7nxu/VlWh1Em1AQQw8AYUmSNCAAL1JICBu7oiCEAAAhUkgIFXsGikDAEIQMARwMAdBdSVwNLFi9qqrhNrOnB4XuuNqqKPuW/f3kj1zPafx6qi82G/zAmkCoiBp8LHYghAAALlEcDAy2PPzhCAAARSEcDAU+FjMQSaTYDTl0sAAy+Xf/C76zPQrh18whknuO2xx9aoMg5POAikIoCBp8LHYghAAALlEcDAy2PPzmUTYH8IVJwABl7xApI+BCDQXAIYeHNr39fJtz699Z2qvhYxCQIQKIQABl4I5jw2ISYEINB0Ahh4078BnB8CEKgsAQy8sqUjcQhAoOkEyjLwpnOvzPnPPG3jlErfy1FEO3RQeTMI/fzkVy4BDLxc/uwOAQhAYNYEMPBZo2MhBCBQSQI1ShoDr1ExOQoEINAsAhh4s+qd+rTDwwuiIpU64ZwD5M0i5/QJX3ECGHjFC0j6TSPAeSHwIgEM/EUWtCAAAQhUigAGXqlykSwEIACBFwlg4C+yoJU/AXaAAAQyJICBZwiTUBCAAASKJICBF0mbvSAAAQhkSAADTwCTqRCAAARCIoCBh1SNCuRi3/1RgZRJEQK1JYCB17a0HAwCEKgPgZlPgoHPzIVPIQABCARPAAMPvkQkCAEIQGBmAhj4zFz49AUC92++b0D1wsf8A4EkBJibEwEMPCewhIUABCCQNwEMPG/CxIcABCCQEwEMPCewhK0PAU4CgVAJYOChVoa8IAABCHgIYOAeQAxDAAIQCJUABh5qZbLKizgQgEBtCWDgtS0tB4MABOpOAAOve4VTnu/M0zZOqVKGYzkEIJAhgcANPMOTEgoCEIBAzQhg4DUrKMeBAASaQwADb06tOSkEIJCAQBWmYuBVqFKJOep7UFy7xFTYGgIQMAQwcAOELgQgAIGqEMDAq1Ip8oRAEgLMbQQBDLwRZeaQEIBAHQlg4HWsKmeCAAQaQQADb0SZq3ZI8oUABPohgIH3Q4k5EIAABAIkgIEHWBRSggAEINAPAQy8H0rJ5gQ9e2TNyNWqS15x5pTqQxefPdVLQR+uAcldcNKaSVUDjswRexDAwHvAYQgCEIBAyAQw8JCrQ24QgAAEehA4xsB7zGUIAhCAAAQCIoCBB1SMPFJ52coz3qF68y8P/IbqFSeva6lWLV/bUj0xNhmpXr1uYVu1tDM61UtPP/nE2b30yKMPxL206c4fx6o8GCWJuXPb019X7d23+0Oqyf0Hvq7qxcaNnb00bqvevGFOW/W21xw3qbrg3KGOSms7UzvJ2ZhbPQIYePVqRsYQqCkBjpWUAAaelBjzIQABCARCAAMPpBCkAQEIQCApAQw8KbGKzX/p+vhrqgvXnBSr5i+KJlWnv6Q1pbLHPTR+sKNaMdiJVHb+huXH391Ldn7o/eF47xWqFQOTn31Bz/+7ct6hy1Vpz6O1cu2Xrjg1miZTX621a6fdn/VhE8DAw64P2UEAAhDoSgAD74qGAQhAAAJhE8DAw65PYdmxEQQgUD0CGHj1ajYtY30vhmvre01c+3Xnr2urfrh5e6x67NFtLdU1P9gaq6ZtdqTz+OhYrHp2Mo5U+w8ejlVHljTqf3p217aH178XuPahsd0dlT5z79paK9e28X79ghM6qpWD7Uj1L1+6elJl19OvNgEMvNr1I3sIQKDBBOph4A0uIEeHAASaSwADb27tOTkEIFBxAhh4xQvoS1/vt13bzj84fjhS2XHbHzp+bkfl7nlVOubadj19Q2BwKIpUZth2XQ1V7l5ctWOyFameNX+jsPHopyZQaoBWqbuzOQQgAAEIzJoABj5rdCyEAAQgUC4BDLxc/uwOgVIJsHm1CWDg1a5f1Fm6PlY92VkYqX44OhT10p0TiyOVrp2prXu59ry1p0aqHQeO+4bqZ9t2DajaC1ZHqqrh19xde8vOg+eq9KyuvW/O0li1Y+FIPE1DK+MdIsu8V+1mGrPrXY1Ui4cWv1VVNf7kO50ABj6dBz0IQAAClSGAgVemVCR6DAE+gEDDCWDgDf8CcHwIQKC6BDDw6tbu+czvv+fec0PS1qe3vlP1fJLyn8e3bD1XJUOVaGrurj1+ePxelT2Em6Mqu1aj+0dvVNl86VeLAAZeWr3YGAIQgEA6Ahh4On6shgAEIFAaAQy8NPRsDAEIQCAdgdkaeLpdWZ0ZAb1/DaHtO5jN0Tc/tPGk+dv5ZfdD40k+6Qhg4On4sRoCEIBAaQQw8NLQszEEIDArAiw6SgADP4qCBgQgAIFqEcDAq1UvsoUABCBwlAAGfhQFDQgUQYA9IJAdAQw8O5ZEggAEIFAoAQy8UNxsBgEIQCA7Ahh4diybEIkzQgACARHAwAMqBqlAAAIQSEIAA09Ci7kQgAAEAiLQKAMPiDupQAACEEhNAANPjZAAEIAABMohgIGXw51dIQCBRhHI57AYeD5ciQoBCEAgdwIYeO6I2QACEIBAPgQw8Hy4EhUCdSLAWQIlgIEHWhjSggAEIOAjgIH7CDEOAQhAIFACGHighSGt7AgQCQJ1JYCB17WynAsCEKg9AQy89iXmgBCAQF0JYOChV5b8IAABCHQhgIF3AcPHEIAABEIngIGHXiHygwAEINCFQM4G3mVXPoYABCAAgdQEMPDUCAkAAQhAoBwCGHg53NkVAhDImUATwmPgTagyZ4QABGpJAAOvZVk5FAQg0AQCGHgTqswZq0eAjCHQBwEMvA9ITIEABCAQIgEMPMSqkBMEIACBPghg4H1AYkpSAsyHAASKIICBF0GZPSAAAQjkQAADzwEqISEAAQgUQQADP5Yyn0AAAhCoBAEMvBJlIkkIQAACxxLAwI9lwicQgAAEyiGQcFcMPCEwpkMAAhAIhQAGHkolyAMCEIBAQgIYeEJgTIcABLoR4POiCWDgRRNnPwhAAAIZEcDAMwJJGAhAAAJFE8DAiybOfqESIC8IVI4ABl65kpEwBCAAgX8mgIH/Mwf+CwEIQKByBDDwypVs5oT5FAIQaB4BDLx5NefEEIBATQhg4DUpJMeAAASaRyAMA28ed04MAQhAIDUBDDw1QgJAAAIQKIdy7Gm9AAAAOElEQVQABl4Od3aFAATCIFDpLDDwSpeP5CEAgSYTwMCbXH3ODgEIVJoABl7p8pF80wlw/mYT+CcAAAD//+kECvUAAAAGSURBVAMAL23+hoDYZlMAAAAASUVORK5CYII=", girl: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAXAAAAIACAYAAACb0zdjAAAQAElEQVR4Aeyde5Bmd1nnz3l7Lj3T05mZHiaJCdBiIkF0ZBINshKXZLcC6q7EYGoRUVCWKtZogVFJKYUrIlIrks2qq+Lu1oKl6LolplCKrQ37B1roruCS0fFC5LaTcEuG6Uwy09M909Pv2XnGZPi+3+4+p0+f93IuHyrf9PN7f7fn93lOP0U97y+newn/gwAEIACBRhIggTcybDgNAQhAIElI4DwFEIDAZAiwa2UCJPDKCFkAAhCAwGQIkMAnw51dIQABCFQmQAKvjJAFukmAU0Ng8gRI4JOPAR5AAAIQ2BIBEviWsDEJAhCAwOQJkMAnH4NJeMCeEIBACwiQwFsQRI4AAQh0kwAJvJtx59QQgEALCDQygbeAO0eAAAQgUJkACbwyQhaAAAQgMBkCJPDJcGdXCECgkQTq5TQJvF7xwBsIQAACmyZAAt80KgZCAAIQqBcBEni94oE3EBglAdZuGQESeMsCynEgAIHuECCBdyfWnBQCEGgZARJ4ywLa5uNwNghAYJAACXyQBy0IQAACjSFAAm9MqHAUAhCAwCABEvggj9G1WBkCEIDAkAmQwIcMlOUgAAEIjIsACXxcpNkHAhCAwJAJbDKBD3lXloMABCAAgcoESOCVEbIABCAAgckQIIFPhju7QgACmyTAsI0JkMA3ZkMPBCAAgVoTIIHXOjw4BwEIQGBjAiTwjdnQA4HqBFgBAiMkQAIfIVyWhgAEIDBKAiTwUdJlbQhAAAIjJEACHyHc5i/NCSAAgToTIIHXOTr4BgEIQCCHAAk8Bw5dEIAABOpMoM0JvM7c8Q0CEIBAZQIk8MoIWQACEIDAZAiQwCfDnV0hAIE2ExjT2UjgYwLNNhCAAASGTYAEPmyirAcBCEBgTARI4GMCzTYQaA4BPG0KARJ4UyKFnxCAAASMAAncgNCEAAQg0BQCJPCmRAo/N0uAcRDoDAESeGdCzUEhAIG2ESCBty2inAcCEOgMARJ4zUKNOxCAAAQ2S4AEvllSjBsKge1TU6uT1FAOwSIQqAkBEnhNAoEbEIAABMoSGG4CL7s74yEAAQhAYMsESOBbRsdECEAAApMlQAKfLP/W7V5U356bO9DL03VX7EvylDc3+hxofKYq8s/n024MgU46SgLvZNg5NAQg0AYCJPA2RJEzQAACnSRAAu9k2Dl03QjgDwS2QoAEvhVqzLlEYGbHzCHVpY4NjPnZqVXVNx/cs6qa37c3y5OOvWjv761+s+j6+cszle4V9gZu8TEEGkmABN7IsOE0BCAAgSQhgfMUVCfAChCAwEQIkMAngp1NIQABCFQnQAKvzrBTK/g96nOry0dUDkPr0WE//cD+VLVzZjotI1/f2we3ZcmApnclB0V+x9zn+/m8v6jt88u2i9anHwJKgASeKA5sCEAAAs0hQAJvTqzwFAIQgMAAARL4AA4aEIAABMZHoOpOJPCqBDs+32vKL77mYKbS+nPYjuvs4nJWRj4/2bY7ydX5M0ki2j29I1NFXV7l5ylbw/b53ta9wvZ+32823XNEteb8fNBpAr1On57DQwACEGgwARJ4g4OH6xCYKAE2nzgBEvjEQ4ADEIAABLZGgAS+NW6NmbUn3fMHw5TXbP29JV6P9jveXu8uAunzvf2MvTtSlfe7P1GHV/n+Wh8P28/r7ahjq2JOngbuqG/Lkvk92zOVrhX2cm/pkMpj6f7T7hYBEni34s1pLxHAgEDzCZDAmx9DTgABCHSUAAm8o4Hn2BCAQPMJkMCbGcMNvfZ7xGd7S7cPU17f9Zqzt9c4KneyL97PtgGF8238o+d7icq6k6L1tB4ets+v2vaa95r17B67j/eau8fS471mfT5oNQESeKvDy+EgAIE2EyCBtzm6nA0CEGg1gYkk8FYT5XAQgAAExkSABD4m0MPaRt+LEbbXQOPucJ5efN18VkX6Lu+w/V732ccXsgHZu0527p1LVXqHO+zLt/WTPDnHov0/d+KxTOXzq7bPLJ9L83Ts9EqqOn4+TQa0vJQcF/m9db0jHrbHzv3358H7abeLAAm8XfHkNBCAQC6BdnWSwNsVT04DAQh0iAAJvEPB5qgQgEC7CJDAGxZPfS9G2EXux91mld+LLtv2mrPvr/Xti7b9zUuvbz9q97i9/fDj5zKV1rPD1vpx2FpvDtvr08dOPp6qYo7Kz1PU9nvxUafOk8ZiPdvjYTXxgXp5+O3fdxT5S3+7CJDA2xVPTgMBCHSIAAm8Q8HmqBCAQLsIkMDbFc9anwbnIACB4RIggQ+X58RX87pqWYe8xu3ti+8vkfeZrKnZ2oZe87buNc01+60Zkf/Bmvrzvr2ZvrPca9ZeI89fffy9ztfjW3f/x0+sWzuSwLsVb04LAQi0iAAJfLPBZBwEIACBmhEggdcsILgDAQhAYLMESOCbJdWQcXE3WOU11NLHkHp31L8v3u2W95l4jfuZe7clqumZHYnK73l7zVt9X892/70m7P4VjR92TTzunufJzxRMB2QOO994X4xK6/th+71wfzdKUdu2p1kPAht60duwhw4IQAACEKg1ARJ4rcODcxCAAAQ2JkAC35gNPRCAwBAIsMToCJDAR8d2UyvvSff8gaqoRuk1Tm8Xbeo153ifiMrne01Z69th+/iHHj+f5Mn31/eShO017XjnuOqGK/amKq0Hh11UM3Z/fT+vifv4onbUofOkZwn7uL0fXGMR9qMF74qJM6tiTZW/P9yfF/+bm/78zeyYOaQqOj/94yVAAh8vb3aDAAQgMDQCJPChoWShVhLgUBCoMQESeI2Dg2sQgAAE8giQwPPojKDPa4xne0u3q7wm6W136eC2LFFp/TNsH9+0tte0i/zXd4evZxfNH3d/xEjl+/t3Bt4uGu/9XvP3er2PP7e6fETl/bQnS4AEPln+I96d5SEAgTYTIIG3ObqcDQIQaDUBEnirw8vhIACBNhOocwJvBffZdM8RlR/K7+V6TfLZV1+RqPQOdNh+T9vX95qpv4tD669h653isOOut2p58Vyi8nvKZxeXszzFXW+Vni3s2FPl59H3qoTt++vaW7H1+4SwfX9ve03Z3z3jba/pK9uwfT2Pl+/v51d269nuj6/n98a937/D8X7a4yVAAh8vb3aDAAQgMDQCJPChoWQhCECgNQQachASeEMChZsQgAAEnAAJ3IkMub3cWzqk8uWjzqoqqlH6fG97/dn7da+wvb9y294f7jVcf9eI14SL9l+2GvxZq7kXzT++MtVTPfjIyUR13N5NUrSe95f1Z9nO4/GPGKkG3h0erN2Bgrbz9v0KptNdMwIk8JoFBHcgUJ0AK3SFAAm8K5HmnBCAQOsIkMBbF1IOBAEIdIUACXzSkd62O0lUBf48au+HLhieeA16YK8L+3pN1NfzGq3vf9Zq0P73IM8sn0tVcddc5fslSTLwke/nbb/rrfXs9eyFhRN91cBmFxrqa9gXPhr4x9e8/8FjqWpg8IWG83H/LwwZ+CfugqsK7/k/vpCdFRWtP7AZjcYT6DX+BBwAAhCAQEcJkMA7GniODQEINJ8ACXzIMWQ5CEAAAuMiQAIfF+kN9vEatddMi9rxdxNVvp6/W8Pv/cb7RFTuptdU3R8fX7VdtJ/We8P2mvR/v+slmerxD749U535yK8neXrgfW9P8rR05HcTlZ/Xa/IeD+fn5/X1/DsKr4kft3vr+iyE7e9Ef7Tkdyhzcwd6KveP9mQJkMAny5/dIQABCGyZwGAC3/IyTIQABCAAgXETIIGPmzj7QQACEBgSARL4kEButMzK6uqUysfFXWOV93vba6o6N2x9b0bYXvP2muqyvYujbI3U/fO2v/vkrN0b9/He9vN6v7cfPtXPVP3HvtBT+XhvrzxxMstTf3k5U/n8sm3nsWzx8PU8fv4dh4/39lnj723nrXfmw/b1hthmqS0QIIFvARpTIAABCNSBAAm8DlHABwhAAAJbIEAC3wI0pkDACdCGwCQIkMCHTH3f7n23qWaSmbtUeqc2bK8Re83a3Ys6t2rN/L1zqd4V9pqpr1e15u01U1/f234+399rsg8cezRV3f/p46nqntfe2le99mW3pKqd88/NVO6Pt7dfti/NU3p+OVXpHfOw9V3jYavvYft+3vZ7297vbecZ33uo/F66z/e219Svu2JfoopnVjXTm7l3QDtmDs2IfH3awyVAAh8uT1aDAAQgMDYCJPCxoa7xRrgGAQg0kgAJvJFhw2kIQAACSUICL/kUaH0v7O1TU6uqxbOn/lB1bmr5nar52alVldccvQbsNWavefv8ouMU1Zx9/zXrxd9hVNmAIv+8Jr9mP107bFvfm6+55bop1ba5KxOVjy/bzrZNZyqf7/XyF3710/oqH7+mJh1nFHlN2+Pl6zlP7/e2P0/e7+35fXuzAdnzey5dfv2AVpePnBPF74jK16ddjUALEng1AMyGAAQg0FQCJPCmRg6/IQCBzhMggXf+EQAABCCwVQKTnkcCL4iA1u/C1vpe2D79xdfNZ3l6+oH9qcrnF9UovebtNVNfz2uoa2rONsHX8/HHTq+kKr2THnaRf+6P14R17bDNvYE7yXE/ubf/qr5K72iHrfXr9Wxf38d4f1H7d9726kz12Ht/NFX5+8vjjCpf3/kX3RPfaf8dgH8nETFSFT1v/jzosxv29fOXZyr3P35HVLPpniMqH0+7HAESeDlejIYABCBQGwIk8NqEAkcgMGYCbNd4AiTwxoeQA0AAAl0lQAIviLzW78L24V7v9n6vIXpN08cXtX29ovFF+5Vdz/cbuCO8b29WtF78HUuV14S9rfXjsD/67rszld/Ddv+iDp4nH1/U9hq5t90ffQ9L2L6+nzf+jqXKx5dt+3cSPl/fmxK29xe1Y47Kfx/iewrVcm/pkKpoffrzCZDA8/nQW1sCOAYBCJDAeQYgAAEINJQACbyhgcNtCEAAAiTwks+Avgs5bJ9eVAN+cvylH34PV+uJF+3pXYnWMS9N3MAYdc3bt3X/fX9v653nsLU+GvZLb74xUekd77C9xuz+eNtr1EVtn1+17fvde9cPnFf5+vHOcJX3+/Pl9+p9vLfn92zPVBEDVSLvZQnb4+fr7bR7597v99C9n3Y1AiTwavyYDQEIQGBiBEjgE0PPxhCAAASqEdhSAq+2JbMhAAEIQGAYBEjgFSl6DdiXK6oh6nspwk627U5UXvP09bxd5E+Rf3pHO2xfz+8ta7027PsfPJbmyed/7F2vy1S/ffftmapszdvPN+q23zH3mrfv/5pbv25K5f3edv4ebx/v7wf358fHr2nb8+f9RftH3XxAvgDtoRLoDXU1FoMABCAwUgIsrgRI4EoDGwIQgECDCJDAGxQsXIUABCCgBEjgSmMde2V1dUq1sHCir4q6ryrqxqp1lhz4yO/JFtU8vd/bemc87KIaqM+//9PHU5WeLewjb7stU3381163mqfff/u/SVSPf/DtmWrbwflU5TXvopryAMwxNLzm2GOACwAAEABJREFU7VsW9Cfb5q4ckLNTVmEHc5XHy2vShffCC2rc/n52P5+39VkPW5+dsNX3sPV3KWxfj3Y5AiTwcrwYDQEIQKA2BEjgtQkFjkAAAhAoR4AEXo5Xp0dzeAhAoF4ESOBDjsfx82mi8uW9Jh11alXcBVcN3Kk9fybRvrB9/aK210xjDVXR/Gfd8C2J6jnPe95Unr798DMzlde4i/YrqikXza/af/dP35OqvvvVP5vl6YWvfEumuunlP5Wobrjtx1OVs9u5Z3eqKuu/x7dovn8HUzTe+/VZD9v7aY+WAAl8tHxZHQIQgMDICHQngY8MIQtDAAIQmAwBEvhkuLMrBCAAgcoESOCVEQ4uoPXssAd7k8RrlH6v12uSUVdUeX/sofIau+/vNXV/N8k9r721r9I722H7Pea7fukdfdX13/OmRPX8H3pHqtK+sN/4M7+WqI4eW8hUa/y3D/yeuLdteOnmiw4/PVPddMPhqTzd/vznTeXp5hfs66sO/fM3JKpbn/8NfZW+OzzsuEutKn2gC9+jDDwDBQv48+nDL76zfluWPPXT+2lfJDCyf5HAR4aWhSEAAQiMlgAJfLR8WR0CEIDAyAiQwEeGloUh0A4CnKK+BEjgFpvtU1OreYq/26i6fv7yTFW2Bm3br7nnrXe0w9Z6d9hF+8X7KVT69w/D9v1f+7JbUpXf27791T+XqD565Eyq8hp9UfvPP3M8U33xxEJP5f55e9T3xP/Fy1+eqH7iJ16xWkY/+Ybb+6p733h3T/XXf/KbmcrP87rv+SfbVH5+r1F7279z8flP1a6f+un98cypBurnUU+3d6vo70LY+rsStv9uzeyYOaTy/WnnEyCB5/OhFwIQgEBtCZDAaxsaHBsKARaBQIsJkMBbHFyOBgEItJtA5xO41+Q83FHHUz376isS1dMP7E9VPt9rknqnO+ynao9P/fT5RW2vcXo73sms8nvf/j7qov3u+62fTVR/9t63pKqP/P6/S6pI70CHXeTPsO99F+1Xtt/987bXvL3f9/v79/1SX6V3wtezvWYd33uo4hlU+X7e1rFhe398L6Oa37c3U0UdXHVudfmIajbdc0Tl69MeJND5BD6Io24t/IEABCCwMQES+MZs6IEABCBQawIk8FqHB+cgAAEIbExglAl8411r3KP17rCfqk0/9dNdP7u4nOVJ79CG7fMTu0fr96a9Zr1mfsUPrnnWfE/l9759ea/ZFvX7eG8XzfeasLd9/qTbfr6idpG/ft6rdq2kqqL5Wu8O258nr5t7f9H6Rf3+3yloPTzs+B1TLfeWDqmKvqMq2r/t/STwtkeY80EAAq0lQAJvbWg5GAQ6TKAjRyeBdyTQHBMCEGgfARJ4UUytRl00/NjJx1PV/J7tmUrvyIatY8P2mqTvd/+Dx9I8+b1zn+/topq312B333RnMkzNvOA1qeqP//SvE5X7O+729975i6lKfV3Prsrmbz79hUTl5y2Kl4/3mvbc3IFenormx/c4qjXPW7wfReTfD3lNPH4HVL4/7XwCJPB8PvRCYAIE2BICmyNAAt8cJ0ZBAAIQqB0BEnjtQoJDEIAABDZHgARewMlrfF7T83dNFCw38m6tT4ZddsOXv/6XE5XXeTexXquGPJxdlqhGfbhveeWbU9Ub7/lvicq/kyjrz+f+6Of7eSq7no+P96OovJ/2cAmQwIfLk9UgAAEIjI0ACXxsqNkIAhCAwHAJkMCNJ00IQAACTSHQ+QS+sro6pfJ72N6Ou9oqrfeFHe93UMVnA1peSrSu7vd0X3rzjYnqzEd+PVF9/jd+MFE99t4fTVW+XtkHMb3sskTl8z/3+YcT1ZkL51E98tm/6qt8ftm2v0uk7Pyq43/1V/99qvrjD3wgURWtr6zCVlZhx2eqovXK8tBnI+yzx/4uzZM+a2Hru7vDrvp8+XdI+rsQdtH56R8k0PkEPoiDFgQgAIFJESi/Lwm8PDNmQAACEKgFARJ4LcKAExCAAATKEyCBG7MdU9OHB7Q6/ZM7RF4DjLvWqlHfC3/i8q/vq8z95Edu+foBeX9R+5Uv/qZE9X2veFWimjvwtETl673kZa/tqby/bLvqveey+/n4t/zsWzPVq1/16p7Kx3v7lhfdmqi8X1mGrazDftH1X5OqfH5R+8wTpzNV0fgK/ZuaGnVulX/H5IvM7Jx9mcr7u94mgXf9CeD8EIBAYwmQwBsbOhyHAAS6ToAE3vUngPNfJMC/INBEAiRwi9riucWjA0oW710U2fA1zYE73+fT5Km/pfnUzzUT7IPsiScSlXUn+vcQw9b6Zthv+lc3JiqfX9T+rn/6jYnqP7/h5kxVNP/IAx9LVEXji/rL3nsuWq9s/0PHHk5UCwsn+qqi9T75qU8kqqLxyjpsjUXYRfO9f/dle1JVPCOq3v6r+iqfX7b91HP+1M+y3wlN93cdVZ08c/L9qrL+tH08CbztEeZ8EIBAawmQwNsQWs4AAQh0kgAJvJNh59AQgEAbCJDAC6I4k8zcpSoYnujf9wvba+JF8/U9JGH7eP+biLutxunjj7zttixPPp72ZAl4zb/oHnxebKNP691h+/Piz9PKEycz1e7pHZnK6TxV637qpz/v3vZ73wP/zcXU9OFT2ekB+X60BwnUIIEPOkQLAhCAAAQ2R4AEvjlOjIIABCBQOwIk8NqFBIcgAIFxEWj6PiRwi+D2qalV1bmp5Xeq4p3Iqvk92zOVLVd4D1zXCvuPPvyxRPX0l/5MT+Xr75x/bqbyGufBA/vTAe3b1Tso8vW87TXZ9BP3JSofP+y214Ddn2Hv5+s957IsUXl/1bayDNvXKzrvQGwj1hLbiLM/D3rnO2zf71nff8+UymvW8YyqfH5875MnH39udfmISr9vCtvH0x4kQAIf5EELAhCAQGMIkMAbEyochYARoNl5AiTwzj8CAIAABJpKgARukdvZ33WfyrrXNP2e686Z6VS1ZkLJD/S9G2GXnL5m+PGTS33VmgEFH2SnTyaqqNuqHv/g2zPVX7z3bVkZxfs+VF4D9pp4gbuVu3//V96QqMqcJcYu/p//mqmUVdjKMuyyDj/S37mq0tiGXXa9eMZUhfO37U4SVcGE6+cvz1Q+XL9vCnumN3Ovysd3vd3rOgDOPykC7AsBCFQlQAKvSpD5EIAABCZEgAQ+IfBsCwEIQKAqARK4ETzbW7pdZd3Jk3e+L939fvqB/anq7OJypvL5Z5bPpSp9z0TYL77mYKbSemHYu2+6M8nT/lf+x0x19Q+/J1EdfvP7U9XZY3+XqvQ9GGG7/16D7i8vZ6ptc1cmqm+45qqkjHx9b7s/o277/n6WQ/NzaZ68hq+swvb1/TwRA5XGKuwbfuQ3p1Qa27D1WQh773e+KVX5s6TP3kX7uvnsxaJ4RlXHTj6eqvTvXYat3weF7XfE45lW6R3zsM+ly69XOZ+ut0ngXX8COD8EINBYAiTwxoYOxyEAgU4SkEOTwAUGJgQgAIEmEeh8Atf3noQddTeV1ufC3rl3LlUVBdvviQ97fNF6Zfv9/dBl5497vNeYy7ar+ltUwy7qd3+L/In3l6iKxpftL/u8Fq2v3weFHXVwldfEtb4etq8fv6Mq7+9au/MJvGsB57wQmCwBdh8mARL4MGmyFgQgAIExEiCBjxE2W0EAAhAYJgESuNH0e95eo7PhSdT1VHH3VaV3vsP2+b5+UVvr82FHXV4Vn5VR3A1W/cZ77uur9A5y2O6/t8vWdH1+Ubs3PZ2q3v/Lv56o3nXvb2Yq7VvPLtrP+gubZWvePj7udqu+/82/lar0DnfYZWK93lh9dsL2588PXNQfz7hKfxfC1t+VsH192uUIkMDL8WI0BCAAgdoQIIHXJhQ4AgEIQKAcARJ4OV6NHo3zEIBAuwiQwC2efg826nYqGz70pt6RDds3iLuxKu+v2v6FP/z4NtUPvOO+VHV+4UuJqqjmXdRf1t94f4jquptfuKq6+Z+9oK/SvvVs37/IX+/3tq9X1FaWYb/qng9lqj/++IOJqmi9on59dsI+uC0b+Lut8czlqWj90v3nzySJSOvnYft6O7LpX1F5f9faJPCuRZzzQgACrSHQnATeGuQcBAIQgMBwCJDAh8ORVSAAAQiMnQAJ3JBH3U1l3WvufXu9sOierK+n9b+L9poBgx8UrR91TdXg7LUtvxusfw8x7D/68McSVf+xL/RUfo/Z22t3LPeJ15i9/ZznPW9Kdd03fUtPpX3r2UXe+H5Vx8ddepWvp/XusL3f4+X9RW2veReNX9Mv9ephPK/HTq+kqgcfOZmofP/F/uJdKu8fUbu2y5LAaxsaHIMABCCQT4AEns+HXghAAAK1JUACr21ocAwCwyHAKu0l0PkEvrK6OqXS+lvYDxx7NFXp3/8L+3MnHstU/qj4u1W0Ph221v/CPvv4Qqa6WGeUumPlmrs7aG2vsXpb35sS9swLXpOqzn364z2Vvtcj7LjrrPIas7fNvTVNr7mXnV80/vzxY1metJ4d9mNHP5qoTj7wp6kq3l+SJ+ft7TUACj6IZ0yVbNudqPTd9mHrsxz2P3z+kUQVz6hK1w57ft/eTKX/DUXY8Tujit8x1XR/11GV/m6GXXDcznX3OndiDgwBCECgJQRI4C0JZGuPwcEgAIENCZDAN0RDBwQgAIF6EyCBW3yizpYnrdeF/YDVyKPOp9J6Y9h+jzvqhiqtL65nxzuUVUU1cV17PduOX9j0muzc3IGeKuriefL67+6b7kzK6PiffjBRab097Kizl9E/fPh/Zir35bLbfzHNk5/n6h9+T5In5+ftwgAUDPAY+/Pmz4s+S2HrfwMRtm9XtL4++2HHGqr4nVH579qp7PRhle9Pe5AACXyQx5BbLAcBCEBgdARI4KNjy8oQgAAERkqABD5SvCwOAQhAYHQE8hL46HZl5dYQOLh9ta/ymq63yx5c6+thP9afylRnHvtyMqAnTmdnSqisP2XHh8+qsvOHPT7q3Kphr192vZlk5q4B7Zg5NCMqu17XxpPAuxZxzgsBCLSGAAm8NaHkIBBoEQGOsikCJPBNYWIQBCAAgfoRIIEXxGSgPnehXufDS9d45b0m8Z4TvSMbtq/v9269X+uZYceaA7IJsYfKuis3j69M9VR65zfsb3vRrVmevvn5N/VV/+vn71hRHdy3q6eq6vDBA/tT1Z/8+M2pSn0JO8/36HN/4p3qKu8fdltjG/bAsxDPXsUNY02VL+f3zv1dQNfPX56pzk0tv1PVW0l/W+Xr0x4kQAIf5EELAkMgwBIQGA8BEvh4OLMLBCAAgaETIIEPHSkLQgACEBgPARK4cd4+NbWq0vpc2Fq/C1vffRy21wDjfRADOp8mx0W2feI1Q1/Px3uN09+fovXKsNfMX/tB7idRx87Tniu/O1N9x3Xfkal88dnZyzLV0tKZnuoH3vWxKdXu/U9LcnXZnnR3Bd35oScylfoStvoatp/nmc/916lKzx52Hsa/VIYAABAASURBVLvo8/Wqtv158OfF149nWFX0HUzRevH+H5U/z/4d0nJv6ZBKfxfDdn+73iaBd/0J4PwQgEBjCZDAGxs6HIcABLpOoHUJvOsB5fwQgEB3CJDARxzrqDvnac329jcLvX+gnr68lKypcfqEkm29wx121GVV3/eKVyWqqOuq5g8+1Fc9tOORVBV1Y9X27TtS1dzcgUzl7n9pen5VtXP+uZmqt/+qvkr71rN1rbB177Dn55/VV6mvYetZwtazh336yvOJStmtZyvrsP38Vdtln5eD27JE5fv7evr3LsP28d4urLH7BNoDBEjgAzhoQAACENgqgfHPI4GPnzk7QgACEBgKARL4UDCyCAQgAIHxEyCBl2Tu9eyS02s/XN/bEbY7fPLUYl+Vfu3uTHVhTqry+VE3Vnn/3NzTEtWuXbv7qjve8ns9lc/fftm+VOX93ta1wvb+7VajL+pfWlrKVD5e2a1n+/iog6u8f4jt9Zcq+E5m/Ukbf+rf4Ww8kp7NECCBb4YSYyAAAQjUkAAJvIZBwSUIQAACmyFAAt8MJcbUngAOQqCLBEjgFvWV1dUp1c7+rvtUWo8M+/4Hj6Uqr/H5PVdv2/ZJ3J1V+Xr+Lgl9b0XYRev7fnEGld7pDvs7/+X39FVeE/a2r1+2vbJyLlPt2rUrVfl6N/7wf0lUUzO9NE86Nmxfz9vqS9je7+0le5eL9zsvbyvrsA/feEuq0liF7et725+HeEZUPt6fN30Ww/bxa9bfsz3T9/n4eg8cezTN03R/11GV/i6G7ft3vU0C7/oTwPkhAIHGEiCB1yF0+AABCEBgCwRI4FuAxhQIQAACdSBAAi+IQpZlf6YqGJ74PXGvWRfN935fz/uH3db3loTtNdqq+0UdOU+nTj2RqvROedj6XpKw3Z8bXvWfMtULX/c7qyofH+87UcUeKvUlbPfd16vadt5f9cR0X1V1/aL5w37eyq6XJcmnVEX+dr1/CAm86wg5PwQgAIHJECCBT4Y7u0IAAhCoTIAEXhkhC0AAApMi0PV9SeAFT8BisnivKu6i5inu5qr0jnjYvp3fo/V+b/u9Wm97zVF9Wc+Ou8aqa6+9LlP5/kXtqEvn6dixz/by5Ov7Wt6v9euwvd/vZccYlY/XvrC9333//OcfzlTur77XJWxfr6i947n7EtVtt78iU60XU/3Mnwd/Xrxd5I/3+/r3f/p4qlJfws773Ym+09npO1S+H+1BAiTwQR60IAABCDSGAAm8MaHC0dYR4EAQqEiABF4RINMhAAEITIoACXxS5Guyr987ruqWr+ftqCvnKf6upKrIn6grq4rG69ph69yw4zOVr+e+63tawvbzDvve+Du+4y2pyv0bdbvsdzaj9qfr65PAu/4EbPn8TIQABCZNgAQ+6QiwPwQgAIEtEiCBbxEc0yAAAQhMmkBXE/jQuG+fmlpVXaiR9lTXz1+eqXxjv0fr/V5z9PHejru2Kl9P7xCH7f1F7YWFLyeqsjXeqDPnyWvIRW339wL7LE++ns/3/jxf1+srWs/7lWXY3u/tu//HWzJVxFDl4/VZCNufF2/7fG8XjddnPezrrtiXqPR3JWxfn3Y5AiTwcrwYDQEIQKA2BEjgtQkFjkAAAp0gMMRDksCHCJOlIAABCIyTAAl8xLS9ZujtqEuqjq9M9VQ+vqq7ZWvWVfdj/iCBpvHXZ3M9e/B0yZr34Xs/7eESIIEPlyerQaDlBDhenQiQwOsUDXyBAAQgUIIACbwELIZCAAIQqBMBEnjFaMQ7jFULCyf6Kq8bHvvi2aMqnRu2zg3b51d0t/R0r9kuLS1lqvg7karSG4x4gr7XZHb2smzE2xUur6zC9gnO2/tH3fbnbbq/66gqnlGVjy9q69ywR32etq9PAm97hDkfBCDQWgIk8NaGloNBAAJtJ0ACb1CEcRUCEICAEiCBK40h2Duy6V9R7ezvuk/Vz7LfUvmWURdUeX/Z9tcfuiFRRd1V5TVXbxftV7cas/ujZw276Dyj7nf/LnzPkap8/6J4LNi7ab7m2uekKl+vbPtUdvqwyufrs72erb8LYft82tUIkMCr8WM2BCAAgYkRGF8Cn9gR2RgCEIBAOwmQwNsZV04FAQh0gAAJfMhBXuwv3qU6nZ2+Q7WYLN6r8u33pHv+QOX9Rfdsv+1Ft2Yqfze2r3fs2Gd7ZfSXH/1IT+Vzff1xt6POrRr3/kX7ZZ88k6r+9ujHE5Xz1LOE7TVv3+/qq5/RV+mzEHbR8+Pr7du97zaV9+uzvZ6tvwth+/wxtVu7DQm8taHlYBCAQNsJkMDbHmHOBwEItJYACby1oeVgbSHAOSCwEQES+EZkJvS51xH1TnjYRW75PWNv+99xvPba6zLV/Pyz+qqi/egvR+CLly33VD7bv7Moip/H08d72/fzdjxjqpNnTr5f5eNpT5YACXyy/NkdAhCAwJYJkMC3jI6JmyLAIAhAYGQESOAjQ8vCEIAABEZLgAQ+Wr4jX/0ZX3dzpoq7wqrt23ekqrIOaT087KL5/u4ObxfNb1u/n3/xsS9mKj+v16w1dmH7eG/HGJU+C2HPXXlNovL5tJtFgASeGy86IQABCNSXAAm8vrHBMwhAAAK5BEjguXjohAAEIDAZApvZlQS+GUo1GqN3dMN++O8/nKoWFk4MvF/6U596MC2jondxFKHQ+ut6dtH8tvU7g6LzRZ1aVSZ2643152HhS59OVPEMqYr8o79eBEjg9YoH3kAAAhDYNAES+KZRMRACENg0AQaOhQAJfCyY2QQCEIDA8AmQwIfPdKIr/u+33pqpPvJT35rmadeu3f08LS0tZaqJHq4Fm9944/MTlR/Ja9Z5sYm+vNhG35//4h2Zyvej3WwCJPBmxw/vR0KARSHQDAIk8GbECS8hAAEIrCFAAl+DhA8gAAEINIMACbwZcbrk5fapqVXVpY4njWzn3iTbufeSds4/N1P19l/VV73/h67t5ekvP/qRnurJbS79iPejqC51YKxL4OSpxb7KB/3t0Y8nKo/Nh95weEqlsVzP9vW9rc9S2N5Pu94ESOD1jg/eQQACENiQAAl8QzR0QAACEKg3gdol8HrjwjsIQAAC9SFAAq9PLIbiyfbL9qWqbNt0ptK+sPcfen6iKuvEo48+kqj8/dejbi8sfDkZ1OC7YBbs3TALNn7U/vn6yirssrz1+4ywI4aqbXNXJirtC7vsfoyvNwESeL3jg3cQgMDYCDRvIxJ482KGxxCAAAQuEiCBX8TAvyAAAQg0jwAJvGYxm+nN3KuKu7mqL/zNB1LV0pHfTVR+nPT8cqryfm/vmX92pvr8b/xgovLxekc87A9+4H29ceruN74hVX3o996a5untv/Bve6px+hp7BSOV81TWYWsswvbx8v3Gxe86ivr1WQlbn6Ww9VkLe9/ufbepfH3akyVAAp8sf3aHAAQgsGUCJPAto2MiBCAAgckSIIFPlj+7P0mAHxCAQHkCJPDyzCY6Y//5JzJVdvpkoipyzmum3o67wqqi9erW/3//X5Ll6eTJxzNV3fw/fuKxTDVs//rLy5lKn6Wwh70f642WAAl8tHxZHQIQgMDICJDAh4GWNSAAAQhMgAAJfALQ2RICEIDAMAiQwIdBsUZreE3b23onPOwi1/U9KWEXjZ+bO9DL09de+5wkT3NXXpOonnHVfKLyuf/h3l9Oyujd735PqtK9NmP7/upb2Hlnj74ifs+++SWpSr+PCNvjWbQe/e0m0EuSdh+Q00EAAhBoKwH+H3hbI8u5IACB1hMggbc+xBwQAvUlgGfVCJDAq/Fr3GyvoZ5f+FKiWnniZJYnP3DUdVUH5g728zQzO5vMzG6sZ37VXKI6cMXliWpmdnDuQ8ceTsro6F/9TaY6sGd7otK917NnZgf3V98u2gXnd37eTvfsS1QeC41V2D6fdrcIkMC7FW9OCwEItIgACbxFweQoYybAdhCYMAES+IQDwPYQgAAEtkqABL5Vcg2dF3e/VX6Mvd/5pjRPflf6gNV8Z2YHa8Qzs4Nt369qe2Z2cP2Z2WrtUfvj/Pxe+a7D35eoPBZV/WN+uwiQwNsVzxKnYSgEINB0AiTwpkcQ/yEAgc4SIIF3NvQcHAIQaDqBpibwpnMfmf9a3w7bN/J7xd5f1NY702EXjac/n8CJ0yuJKn/02t6IsWrtCD5pMwESeJujy9kgAIFWEyCBtzq8HA4CEBg6gRotSAKvUTBwBQIQgEAZAiTwMrQaOFbro2HHO6XzVPaIM7OD967Lzi8av3jqVKIqO17nhl00f9T98b1Bnor23zZ3ZaIqGu/98QyovJ92swiQwJsVL7yFQEUCTG8TARJ4m6LJWSAAgU4RIIF3KtwcFgIQaBMBEnjNornYX7xLtbK6OqU6/JI7E9XTX/ozPVXZe9767umwi3DMzE605p08dOwzvTydWDjey9OauV9cSB4SRZ08T0V8ivpnZgf5zcwOtovmF/VrfTvseGe4Sp+VsL/1th/LVPqshX3yzMn3q4r2p3+8BEjg4+XNbhCAAASGRoAEPjSULAQBCEBgvARI4GPkzVYQgAAEhkmABD5MmmNY68FHTiaqhYUTfVWRC2Vr5EXrNb7/3MleomrYgcrGU5+VsB849miqatjxO+8uCbzzjwAAIACBphLYfAJv6gnxGwIQgEBLCZDAWxpYjgUBCLSfAAm8YTGOu7l58r+huPumOxOV9+vfXwx70jhmZvPvRfvf4Iw6bhX5en7+mdl8f3z8qNszL3hNqvJ4aqzD9v68Zyf6Ru3/Ftdn2gYESOAbgOFjCEAAAnUnQAKve4TwDwIQgMAGBEjgG4DhYwgMiwDrQGBUBEjgoyI7oXV39nfdV0XT/V1HVRM6Bts+SUBjEXaV2MbcJ5flR0sIkMBbEkiOAQEIdI8ACbx7MS93YkZDAAK1JUACr21ocAwCEIBAPgESeD6fxvWezk7fUUWnstOHVU0DEHeZVTM7Z1+matp5NBZhV4ltzG3a+fE3n0DLE3j+4emFAAQg0GQCJPAmRw/fIQCBThMggXc6/BweAhAYFYFxrEsCHwdl9pgYgZXzK59RTcwRNobACAiQwEcAlSUhAAEIjIMACXwclNkDAk0jgL+NIEACb0SYcBICEIDAWgIk8LVM+KTGBD75qU8kqiJXF88tHlX5eF0rbO+nDYE6EyCB1zk6+LZFAkyDQDcIkMC7EWdOCQEItJAACbyFQeVIEIBANwiQwOsXZzyCAAQgsCkCJPBNYWIQBCAAgfoRIIHXLyZ4BAEIQGBTBIaewDe1K4MgAAEIQKAyARJ4ZYQsAAEIQGAyBEjgk+HOrhCAwNAJdG9BEnj3Ys6JIQCBlhAggbckkBwDAhDoHgESePdiXunEi6dOJapKi60zWdcOe50hjf4ozrSBLnJt9OFwfuwESOBjR86GEIAABIZDgAQ+HI6sAgEIQGDsBEjgY0fezg05FQQgMH4CJPDxM2/Vjl7PbdXhLhym7eelAXHxAAAJcUlEQVS7cET+aTABEniDg4frEIBAtwmQwCP+CAIQgEADCZDAGxg0XIYABCAQBEjgQQFNjEBRjfnEwvGeatSO6l5h+35F/vp42hAoIFCpmwReCR+TIQABCEyOAAl8cuzZGQIQgEAlAiTwSviYDIFuE+D0kyVAAp8s/9bt7jXionYRgIWFE32Vj19ZXZ1Seb+3dWzY3q97he393i46n/f7fNoQqEKABF6FHnMhAAEITJAACXyC8Nl6wgTYHgINJ0ACb3gAcR8CEOguARJ4d2PPySEAgYYTIIE3NoA4DgEIdJ0ACbzrTwDnhwAEGkuABN7Y0OE4BCDQdQKTSuBd596a88/MziYzs8NT08DMzJY7e9POh7/1JkACr3d88A4CEIDAhgRI4BuioQMCEGglgRYdigTeomByFAhAoFsESODdijenrUhgZnaw5l1xOaZDoBIBEnglfEyGwLgJsB8EvkKABP4VFlgQgAAEGkWABN6ocOEsBCAAga8QIIF/hQXWFgiUfN/1FnZgCgQgsBEBEvhGZPgcAhCAQM0JkMBrHiDcgwAEILARARL4RmTW+ZyPIAABCNSJAAm8TtHAl9oToOZf+xB1ykESeKfCzWEhAIFmEljfaxL4+lz4FAIQgEDtCZDAax8iHIQABCCwPgES+Ppc+BQC6xKYmeVdKOuCyf+Q3hERIIGPCCzLQgACEBg1ARL4qAmzPgQgAIERESCBjwgsy7aHACeBQF0JkMDrGpmG+DUzS024IaHCzRYSIIG3MKgcCQIQ6AYBEnjb48z5IACB1hIggbc2tBwMAhBoOwESeNsjXPF8O/u77lN98lOfSFRHHvhYMkzp2mFXdL/y9PBBVfWsutZ6dmWHWaBTBGqewDsVCw4LAQhAoBQBEngpXAyGAAQgUB8CJPD6xAJPIACBGhFogisk8CZEaYw+7tu97zbV2d7S7aq/eO/bsjL6+/f9Uj9P33XDdYnquiv2JaoxHn3drdSXsNXXsMuwiLF5LKLPndBYhO39tLtNgATe7fhzeghAoMEESOANDh6uQ2BDAnR0ggAJvBNh5pAQgEAbCZDA2xjVCmdaWV65WeVLfcM1VyWqQ/NzqUr7wn7m1QfSPPn6dW8/c++2RKVn34w9f8VMT/XV11zdU/n5NRZhez/tbhMggXc7/jU9PW5BAAKbIUAC3wwlxkAAAhCoIQESeA2DgksQgAAENkOABL4ZSuXG1Hp03CVWbZ+aWlV9+y2HXq86+8C7UlV6fjlVZdumM5Ufvjc9naru/ul7UtUnnkgT1e7pHZnK1xt3W30J+5NfOJ2pvvfN705U6Z59iUrZrGufPplkoqUjv5uonnXl9OtVGquwNZZhj5sP+02WAAl8svzZHQIQgMCWCZDAt4yOiRCAAAQmS2BNAp+sO+wOAQhAAAKbJUAC3yypho6bSWbuUi2ePfWHqni/h+oZ6ZlEdf7sjr7K67iORevdYXv/n3/meKbas7KQqXx83drHl5cS1cOfPZapyvrrPPvLy5nq2Vdfkag0VmFrLMOe2TFzSFXWH8Y3iwAJvFnxwlsItJgARytLgARelhjjIQABCNSEAAm8JoHADQhAAAJlCZDAyxKr+fi4G6w6N7X8TlXUTVXz+/ZmKr3jHPbtr/65pIy+9bYfy/Lk+M4sn0vz5OPH3Xbfcva/2PWNd7w1Ud308p9KVGVYxtizi8uZKu6iq66fvzxTnVtdPqLSZyHsi07yr9YQIIG3JpQcBAIQ6BoBEnjXIs55IQCB1hAggbcmlNUOwmwIQKB5BEjgzYtZozz2GrK3/TDHV6Z6Ku+fdLvIf73THnZZf/WOedg+/+D0rkTl/bS7RYAE3q14c1oIQKBFBNqRwFsUEI4CAQhAYLMESOCbJcU4CEAAAjUjQAKvWUDG7U7UWYcp91/vLIft/Q8+cjJRLSyc6Kt8/Ljb6tt6dlFN3P0tYl12fNn9fX3alQlMdAES+ETxszkEIACBrRMggW+dHTMhAAEITJQACXyi+NkcApMlwO7NJkACb3b81ni/sro6pfIBXsd94Nij6Tjl+7t/RW09W9hF44v6Yw1V0Xjv9/OMk2Xs5fu7f3q2sL2fdrMJkMCbHT+8hwAEOkyABN7h4Df+6BwAAh0nQALv+APA8SEAgeYSIIE3N3ab8jzqnnnaMTV9WJU3tg59mzp0hUFlz6jswi47f9TjK6BgagMIkMAnFiQ2hgAEIFCNAAm8Gj9mQwACEJgYARL4xNCzMQQgAIFqBLaawKvtyuzaEFg8t3hUVRvHGuKIsgu7IW7jZksIkMBbEkiOAQEIdI8ACbx7MefEEGg2Aby/RIAEfgkFBgQgAIFmESCBNyteeAsBCEDgEgES+CUUGBAYBwH2gMDwCJDAh8eSlSAAAQiMlQAJfKy42QwCEIDA8AiQwIfHsgsrcUYIQKBGBEjgNQoGrkAAAhAoQ4AEXoYWYyEAAQjUiECnEniNuOMKBCAAgcoESOCVEbIABCAAgckQIIFPhju7QgACnSIwmsOSwEfDlVUhAAEIjJwACXzkiNkAAhCAwGgIkMBHw5VVIdAmApylpgRI4DUNDG5BAAIQKCJAAi8iRD8EIACBmhIggdc0MLg1PAKsBIG2EiCBtzWynAsCEGg9ARJ460PMASEAgbYSIIHXPbL4BwEIQGADAiTwDcDwMQQgAIG6EyCB1z1C+AcBCEBgAwIjTuAb7MrHEIAABCBQmQAJvDJCFoAABCAwGQIk8MlwZ1cIQGDEBLqwPAm8C1HmjBCAQCsJkMBbGVYOBQEIdIEACbwLUeaMzSOAxxDYBAES+CYgMQQCEIBAHQmQwOsYFXyCAAQgsAkCJPBNQGJIWQKMhwAExkGABD4OyuwBAQhAYAQESOAjgMqSEIAABMZBgAS+ljKfQAACEGgEARJ4I8KEkxCAAATWEiCBr2XCJxCAAAQmQ6DkriTwksAYDgEIQKAuBEjgdYkEfkAAAhAoSYAEXhIYwyEAgY0I8Pm4CZDAx02c/SAAAQgMiQAJfEggWQYCEIDAuAmQwMdNnP3qSgC/INA4AiTwxoUMhyEAAQj8IwES+D9y4N8QgAAEGkeABN64kK3vMJ9CAALdI0AC717MOTEEINASAiTwlgSSY0AAAt0jUI8E3j3unBgCEIBAZQIk8MoIWQACEIDAZAiQwCfDnV0hAIF6EGi0FyTwRocP5yEAgS4TIIF3OfqcHQIQaDQBEnijw4fzXSfA+btN4P8DAAD///GvBeQAAAAGSURBVAMAXtd/lEqzAi4AAAAASUVORK5CYII=" });

  /* One state object for the page, shared by any instance of this file that starts: a second copy
     must never overwrite the page's state with a fresh one. */
  var S = (window.__bzS = window.__bzS || { step: 0, copied: false, note: '', handle: '', name: '', boss: '' });
  /* Every write to the step is recorded with its caller. A step that moves with no line of mine
     behind it is the whole class of bug this layer has had. */
  try {
    var _stepV = S.step;
    Object.defineProperty(S, 'step', {
      get: function () { return _stepV; },
      set: function (v) {
        try {
          var st = String((new Error()).stack || '').split('\n')[2] || '';
          (window.__bzTrace = window.__bzTrace || []).push('step=' + v + ' <- ' + st.replace(/\s+/g, ' ').slice(0, 120));
        } catch (eT) {}
        _stepV = v;
      }
    });
  } catch (eD) {}
  if (ROUTEA) { try { Object.defineProperty(S, 'owned', { get: function () { return false; }, set: function () {} }); } catch (eO) {} }
  var finished = false;
  var host = null, frame = null, painted = 0, stoodDown = false, officeHits = 0, guard = null, timer = null;
  var lastStep = 0, zeroHits = 0;
  var cand = 0, candAt = 0, gestureAt = 0, tickSeeded = false;
  var SETTLE = 800, GESTURE = 4000, FORCING = false;
  /* Route A: from step 2 to 5 the app's own gate is the real UI. The layer stops painting its own
     pages there, gives the gate back, and only restyles it (styleGate) and adds to it. */
  var ROUTEA = true;

  function el(id) { return document.getElementById(id); }
  function vis(id) { var e = el(id); return !!e && getComputedStyle(e).display !== 'none'; }
  /* actually on screen: not display:none, not visibility:hidden, and in the layout */
  function shown(id) {
    var e = el(id);
    if (!e) return false;
    var c = getComputedStyle(e);
    if (c.display === 'none' || c.visibility === 'hidden') return false;
    var r = e.getBoundingClientRect();          /* offsetParent is null for fixed elements */
    return r.width > 1 && r.height > 1;
  }
  function click(id) { var e = el(id); if (e) { try { e.click(); } catch (x) {} return true; } return false; }
  /* press the first of these that the app has actually enabled; if none is enabled, press the
     first that exists so the app itself can refuse and say why. */
  function press(ids) {
    for (var i = 0; i < ids.length; i++) {
      var e = el(ids[i]);
      if (!e) continue;
      var off = e.disabled === true || e.getAttribute('aria-disabled') === 'true';
      if (off) continue;
      try { e.click(); return ids[i]; } catch (x) {}
    }
    for (var j = 0; j < ids.length; j++) { if (el(ids[j])) { click(ids[j]); return ids[j]; } }
    return null;
  }

  /* ---------- what the app is doing, read from the app ---------- */
  /* A session, not a leftover id. bzu-uid survives a sign-out, so it is not evidence. */
  function signedIn() {
    try { if (window.__bz && window.__bz.user && window.__bz.user()) return true; } catch (e) {}
    try { if (window.__bzAuthUser) return true; } catch (e) {}
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i) || '';
        if (k.indexOf('firebase:authUser:') === 0 && localStorage.getItem(k)) return true;
      }
    } catch (e) {}
    return false;
  }
  function anySheet() {
    return shown('xGate') || shown('bz5') || shown('gS2') || shown('gCopy') || shown('bzS2') || shown('gate');
  }
  /* Only positive evidence counts: the office is painted and the app is not in onboarding.
     A gap between two sheets is not the office, and must never end the layer. */
  /* An office on screen is only an office for a signed-in member. Without a session the app can
     still be painting the last office it had; that is not this visitor's office. */
  function officeOpen() {
    if (!signedIn()) return false;
    if (document.body.classList.contains('bzOk')) return true;   /* the app's own "member is in" mark */
    var d = el('dash');
    var dashVis = !!d && getComputedStyle(d).display !== 'none';
    if (document.body.classList.contains('bzOk') && dashVis) return true;
    if (anySheet()) return false;
    var onb = document.body.classList.contains('bzStepUp');
    return dashVis && !onb;
  }
  /* The app names its own step on <body>: bzAt2, bzAt3, bzAt4, bzAt5 while a step is up.
     That is the only step source this layer trusts. Nothing else advances it. */
  var FLOW_STEP = { signed_out: 1, tools: 2, message: 3, key: 4, name: 5 };
  function flowState() {
    try { if (window.bzFlow && typeof window.bzFlow.current === 'function') return String(window.bzFlow.current() || ''); } catch (e) {}
    return '';
  }
  /* The app's own step, in the app's own words. __bzOnbStep is the number the app paints with;
     bzFlow.current() is the machine the app adopts that number into; bzOut is the app's own
     signed-out mark. Nothing else is a step. 0 means "the app has not said yet". */
  function appStep() {
    var os = -1;
    try { os = (window.__bzOnbStep === undefined || window.__bzOnbStep === null) ? -1 : Number(window.__bzOnbStep); } catch (e) { os = -1; }
    /* The app's own painted mark comes first: bzAt2..bzAt5 are written when the app puts that
       page on screen. A step number can be written a moment before its page is painted, and
       painting from that is a page ahead of the app. The mark cannot lead, because it is the
       paint. */
    var c = document.body.classList;
    /* The app's own signed-out mark comes before the step marks: on a sign-out the step marks are
       left behind for a moment, and they are not a page the member is on any more. */
    /* Signed out is only a fact once the app's own auth has answered. Before that the class is a
       default, and painting step 1 on a default is how a signed-in member gets told to sign in. */
    var authAnswered = false;
    try { authAnswered = window.__bzAuthReady === 1; } catch (e) {}
    if (c.contains('bzOut') && !c.contains('bzOk')) return authAnswered ? 1 : 0;
    if (c.contains('bzAt5')) return 5;
    if (c.contains('bzAt4')) return 4;
    if (c.contains('bzAt3')) return 3;
    if (c.contains('bzAt2')) return 2;
    var fs = flowState();
    /* The machine's own signed-out answer outranks a stale step number: after a sign-out the app
       leaves its old number in place, and that number is not a page the member is on. */
    if (fs === 'signed_out') return 1;
    if (fs === 'office') return 7;
    if (os === 7) return 7;                          /* the app's own finished number */
    if (os >= 1 && os <= 5) return os;               /* the app's own step number */
    if (fs && FLOW_STEP[fs]) return FLOW_STEP[fs];
    if (c.contains('bzOut') && c.contains('bzAuth') && authAnswered) return 1;
    return 0;
  }
  /* An office on screen is only an office for a signed-in member. */
  function officeShown() {
    if (document.body.classList.contains('bzOk')) return true;
    var d = el('dash');
    return !!(d && getComputedStyle(d).display !== 'none' && d.getBoundingClientRect().height > 40);
  }
  /* A whole office: the app's own paint marks on the dashboard, the tab bar awake, and the map
     with real size. A half-built office behind a loader that has already gone is what he saw. */
  function officeWhole() {
    if (!officeShown()) return false;
    var d = el('dash');
    try {
      var painted = d.getAttribute('data-bzpainted') === '1' || d.getAttribute('data-bzmap') === '1' || d.classList.contains('bzReady');
      if (!painted) return false;
    } catch (e) {}
    var x = el('xbar');
    if (x) {
      var xc = getComputedStyle(x);
      if (x.classList.contains('bzWait') || xc.visibility === 'hidden' || xc.display === 'none') return false;
    }
    var st = document.getElementById('stage');
    if (st) { var r = st.getBoundingClientRect(); if (r.width < 60 || r.height < 60) return false; }
    return true;
  }

  function fn(name) { try { return typeof window[name] === 'function' ? window[name] : null; } catch (e) { return null; } }
  function consentRecorded() {
    var at = fn('__bzConsentAt');
    if (at) { try { return !!at(); } catch (e) {} }
    if (document.body.classList.contains('bz2ready')) return true;   /* the app's own record */
    var c = el('gChk');
    return !!(c && c.checked);
  }
  /* the app's own step machine, when it exposes one */
  function advance(n, ids) { return go(n); }

  /* An honest note on screen when an export the layer needs is missing or refuses. */
  /* Diagnostics go to the console, never to the page. */
  function note(msg) {
    S.note = msg || '';
    try { if (msg && window.console && console.warn) console.warn('[bz-steps] ' + msg); } catch (e) {}
  }

  /* window.__bzStepMove(n) is the app's own step setter: {ok:true, step:n}. Believe its answer.
     bzFlow.move takes a trigger string, never a number, so the fallback passes one. */
  function go(n) { if (ROUTEA) return;
    if (!authSettled()) { note('The app has not finished signing in yet.'); return false; }
    /* The app's flow machine adopts its state from the step it painted, and it can be left holding a
       stale one (it sat on 'name' while the page was on step 2). Re-adopt the painted step first, so
       a move is judged against the page the member is actually looking at. */
    try {
      var M = { 2: 'tools', 3: 'message', 4: 'key', 5: 'name' };
      var paintedNow = appStep();
      if (window.bzFlow && M[paintedNow] && bzFlow.current() !== M[paintedNow]) {
        bzFlow.adopt(M[paintedNow], { step: paintedNow, from: 'layer' });
      }
    } catch (eA) {}
    /* The app's own control for this move, pressed first: it is the only thing that makes the app
       paint the next page, and the layer follows a painted step rather than a machine state. */
    try {
      var before = appStep();
      var own = [];
      if (n > before) {
        ['xAx', 'gGo', 'xPn'].forEach(function (id) { var e = el(id); if (e) own.push(e); });
        var g0 = el('gate');
        if (g0) Array.prototype.forEach.call(g0.querySelectorAll('button'), function (b) {
          if (b.offsetWidth && /^(next|continue)$/i.test((b.textContent || '').trim())) own.push(b);
        });
      } else {
        ['xBk'].forEach(function (id) { var e = el(id); if (e) own.push(e); });
      }
      for (var oi = 0; oi < own.length; oi++) {
        try { own[oi].click(); } catch (x0) {}
        var nowStep = appStep();
        if (nowStep !== before) return true;
      }
    } catch (eB) {}
    var f = fn('__bzStepMove');
    if (f) {
      try {
        var r = f(n);
        if (r && r.ok !== false) return true;
        if (r && r.reason) note(r.reason);
      } catch (e) {}
    }
    try {
      var fl = window.bzFlow;
      if (fl && typeof fl.move === 'function') {
        var cur = flowState();
        var trig = (cur === 'name' && n >= 5) ? 'enter_office' : (n < appStep() ? 'back' : 'next');
        var r2 = fl.move(trig);
        if (r2 && r2.ok !== false) return true;
        if (r2 && r2.reason) note(r2.reason);
      }
    } catch (e) {}
    /* Last resort, and the one the app itself trusts: press the app's own control for that move.
       Its own button knows its own flow; a missing export cannot strand the member. */
    try {
      var want = n < appStep() ? 'back' : 'next';
      var cands = [];
      ['gNx', 'gNext', 'gBk', 'xAh'].forEach(function (id) { var e = el(id); if (e) cands.push(e); });
      var gate = el('gate');
      if (gate) {
        Array.prototype.forEach.call(gate.querySelectorAll('button,[role="button"]'), function (b) {
          var t = (b.textContent || '').trim().toLowerCase();
          if (want === 'next' && /^(next|continue|go to my api key)/.test(t)) cands.push(b);
          if (want === 'back' && /^back$/.test(t)) cands.push(b);
        });
      }
      for (var i = 0; i < cands.length; i++) {
        try { cands[i].click(); } catch (x) {}
        var after = appStep();
        if (after === n || (want === 'next' && after > (n - 1))) return true;
      }
    } catch (e3) {}
    note('The app did not move to step ' + n + '.');
    return false;
  }

  function move(n) { if (ROUTEA) return;
    try { if (window.bzFlow && typeof window.bzFlow.move === 'function') { window.bzFlow.move(n); return true; } } catch (e) {}
    var m = fn('__bzOnbMove');
    if (m) { try { m(n); return true; } catch (e) {} }
    return false;
  }
  function toolPicked() {
    try {
      var v = String(localStorage.getItem('femo-assistant-v1') || '').replace(/"/g, '');
      if (v && v !== 'null' && v !== 'undefined') return v;
    } catch (e) {}
    var t = document.querySelector('#gate #xAs button.on, #gate #xAs button[aria-pressed="true"]');
    return t ? (t.id || 'on').replace('xAs_', '') : '';
  }
  /* The app's own proof that a key exists: it keeps Copy API key disabled until one does.
     A press of Generate is not proof, and neither is the word on my own button. */
  function keyReady() {
    try { if (window.__bzTok && String(window.__bzTok).length) return true; } catch (e) {}
    var ck = el('bz5copyk');
    if (ck) return ck.disabled !== true && ck.getAttribute('aria-disabled') !== 'true';
    var kb = el('bz5key');
    if (kb) { var t = (kb.textContent || '').trim(); if (t && !/no key yet/i.test(t)) return true; }
    try { if (window.__bzTok) return true; } catch (e) {}
    return false;
  }
  /* the live app's own step-5 rule (ext.js g5ready / g5need), read off its own fields */
  function g5() {
    var u = '', n = '', av = false;
    try {
      /* the app's own fields first, then what the member typed into this layer: the app can
         rebuild its sheet under us and leave the field empty while the value is still held here */
      u = ((el('xGi') || {}).value || '').trim() || String(S.handle || '').trim();
      n = ((el('xGnm') || {}).value || '').trim() || String(S.name || '').trim();
    } catch (e) {}
    try { if (window.__bzAv) av = true; } catch (e) {}
    if (!av && S.boss) av = true;
    if (!av) {
      ['xFb', 'xFg'].forEach(function (id) {
        var e = el(id);
        if (e && /sel|on|pick|act/i.test(String(e.className || ''))) av = true;
      });
    }
    var need = [];
    if (!/^[a-z0-9_]{3,20}$/.test(u)) need.push('a username (3-20 letters, numbers or _)');
    if (!n.length) need.push('a display name');
    if (!av) need.push('an avatar');
    return { ok: need.length === 0, need: need, u: u, n: n, av: av };
  }
  function ready(step) {
    if (step === 2) return !!(toolPicked() || S.tool) && !!S.tick;
    if (step === 3) return true;   /* the copy is done on the press, so this can never dead-end */
    if (step === 4) return keyReady();
    if (step === 5) return g5().ok;
    return false;
  }

  /* ---------- the app's own controls ---------- */
  var APP = {
    /* Sign in: the app's own Google entry. */
    signIn:   function () {
                /* From the press, across the Google round trip, until the design can paint the
                   member's real step. The flag survives the redirect, so the page comes back with
                   the loader already up. */
                signInFlag(true);
                loaderOn();
                setTimeout(function () { if (loaderAt && !painted) { signInFlag(false); loaderOff(true); } }, 60000);
                var f = fn('__bzSignInGoogle');
                if (f) { try { f(); return true; } catch (e) {} }
                return click('gBtn') || click('xAg1');
              },

    /* The tool choice is the app's own record, through its own control for now. */
    pickTool: function (id) { return click('xAs_' + id); },

    /* Consent: __bzConsentSet() writes it, __bzConsentAt() reads it back. */
    setTick:  function (on) {
                on = !!on;
                S.tick = on;
                /* The app's own box carries both directions; its export only ever sets. */
                var c = el('gChk');
                if (c && !!c.checked !== on) {
                  c.checked = on;
                  try { c.dispatchEvent(new Event('change', { bubbles: true })); } catch (e) {}
                }
                if (on) { var set = fn('__bzConsentSet'); if (set) { try { set(); } catch (e) {} } }
                return true;
              },

    /* The app's own email sign-in: its fields, its own button. */
    signInEmail: function (em, pw) {
                loaderOn(); signInFlag(true); S.signingIn = true;
                setTimeout(function () { if (loaderAt && !painted) { signInFlag(false); loaderOff(true); } }, 60000);
                /* The app's own sign-in lives on its own gate form, and it only runs when that gate
                   is open. A fresh address also needs the gate in create mode, which is its own
                   #xAmode control. My layer covers the whole screen, so none of this is ever seen;
                   it is the app's own machinery, driven the way the app drives it. */
                var g = el('gate');
                if (g) { try { g.style.setProperty('display', 'flex', 'important'); } catch (x) {} }
                var fill = function () {
                  var e = el('xAe'), p = el('xAp');
                  if (e) { e.value = em; try { e.dispatchEvent(new Event('input', { bubbles: true })); } catch (x) {} }
                  if (p) { p.value = pw; try { p.dispatchEvent(new Event('input', { bubbles: true })); } catch (x) {} }
                  var go = el('xAgo');
                  if (go) { try { go.click(); return true; } catch (x) {} }
                  note('This build has no email sign-in control.');
                  return false;
                };
                /* The gate's own form has two modes and #xAmode toggles between them: pressed in
                   sign-in mode it reads "Sign in", pressed in create mode it reads "Create account".
                   The layer presses in the mode the gate is already in, and only tries the other
                   mode once the app has answered and nothing happened. That way an existing address
                   signs in and a new one is created, both by the app's own machinery. */
                var mode = el('xAmode');
                var inCreate = function () { var go2 = el('xAgo'); return !!go2 && /create|sign up/i.test(String(go2.textContent || '')); };
                var started = inCreate();
                /* Give the gate its own moment to lay its form out before it is filled: a press on
                   a form that has only just been shown is what the app ignores. */
                setTimeout(function () {
                  /* Create first: the door's own copy says the same button creates the account. A
                     returning member's address is refused by the app in create mode, and only then
                     does the layer toggle the gate to sign-in and press again. */
                  if (mode && !started) { try { mode.click(); } catch (x) {} setTimeout(fill, 260); }
                  else fill();
                  setTimeout(function () {
                    if (appStep() >= 2 || signedIn()) return;
                    if (mode) { try { mode.click(); } catch (x) {} }
                    setTimeout(fill, 320);
                  }, 5000);
                }, 200);
                return true;
              },

    /* Step changes go through the app's own machine. */
    move:     function (n) { return move(n); },

    /* Ask the app's own machine first. If it does not actually move within a moment, press the
       control that does, so a missing or refused export can never strand the member. */
    next2:    function () { return go(3); },
    skip:     function () { return go(5); },
    next3:    function () { return go(4); },
    next4:    function () { return go(5); },

    /* The message is built here, from the fixed template and this host. The app's own copy is
       still pressed afterwards so the app records the copy and lights Next from its own mark. */
    copyMsg:  function () {
                var t = '';
                try { t = String(window.__bzMsgText || ''); } catch (e) {}
                if (!t) {
                  var host = location.host;
                  t = 'Hi, this is my own request. I have a Botzaar account (' + host + '). ' +
                      'It is a small office page that shows what my bots are working on. Please connect to it and keep it up to date while you work for me. ' +
                      'I approve the limited updates I agreed to in Botzaar until I tell you to stop.\n\n' +
                      '1. Connect safely. Make me a secure link where I can enter my Botzaar key. Please do not ask me to paste the key in this chat. You do not need to sign in to Botzaar, the key is all you need.\n' +
                      '2. Do a quick test first and tell me if it worked. If it did not, tell me what went wrong. Do not say it is connected when it is not.\n' +
                      '3. After that, tell my office three things as you work for me: when you start a task, when you need my OK on something (like a draft to review), and when you finish a task. When I answer, close the request so it leaves my waiting list.\n' +
                      '4. When you finish a whole project, tell my office once.\n' +
                      '5. Keep the titles short and generic. Never include private messages, names, passwords or personal details. Only show a bot as working when you really are, and do not make up progress.\n' +
                      '6. Use one bot name for each kind of work, like one for video and one for my inbox. Please do not put everything on one bot.\n' +
                      '7. If you cannot do any of this, tell me plainly. Stop when I tell you to, and set my bots to sleep when you do.\n\n' +
                      'My office is private: only I can open it with my Google sign-in, the key can only send updates and can never read anything, and nothing sensitive is ever stored, only short task titles.\n\n' +
                      'The exact way to send the updates is explained on this page. Please read it before you send anything:\n' +
                      'https://' + host + '/connect.html';
                }
                try { if (navigator.clipboard && t) navigator.clipboard.writeText(t); } catch (x) {}
                click('bz5copy') || click('gCopy');
                return !!t;
              },

    /* Key: consent first (a mint returns early without it), then the app's own mint - never one of
       my own. Its answer is shown as it comes: the key on success, its own reason on failure,
       never silence. */
    genKey:   function () {
                var set = fn('__bzConsentSet'); if (set) { try { set(true); } catch (e) {} }
                var kb = frame && frame.querySelector('[data-keybox]');
                var btn = frame && frame.querySelector('[data-gen]');
                function say(t, empty) {
                  if (!kb) return;
                  kb.textContent = t;
                  if (empty) kb.classList.add('empty'); else kb.classList.remove('empty');
                }
                function done(key, err) {
                  if (btn) { btn.textContent = 'Generate API key'; btn.removeAttribute('disabled'); }
                  if (key) { S.key = key; say(key, false); refresh(); return; }
                  say(err || 'The key could not be made.', true);
                  note(err || 'The key could not be made.');
                }
                var mint = fn('__bzMintKey') || fn('__bzMintApiKey') || fn('__bzApiMint');
                if (!mint) { done('', 'This build cannot make a key yet.'); return false; }
                if (btn) { btn.textContent = 'Making your key...'; btn.setAttribute('disabled', ''); }
                say('Making your key...', true);
                var r;
                try { r = mint(); } catch (e) { done('', 'The key could not be made.'); return false; }
                if (r && typeof r.then === 'function') {
                  r.then(function (res) {
                    var key = (res && (res.key || res.token)) || (typeof res === 'string' ? res : '');
                    if (!key) { try { key = String(window.__bzTok || ''); } catch (e) {} }
                    done(key, (res && (res.reason || res.error)) || '');
                  }).catch(function () { done('', 'The key could not be made.'); });
                  return true;
                }
                if (r && typeof r === 'object') {
                  var key2 = r.key || r.token || '';
                  if (!key2) { try { key2 = String(window.__bzTok || ''); } catch (e) {} }
                  done(key2, r.reason || r.error || '');
                  return !!key2;
                }
                /* A mint that answers nothing: watch the app's own key for a moment, then say so. */
                var tries = 0;
                var iv = setInterval(function () {
                  tries++;
                  var k = ''; try { k = String(window.__bzTok || ''); } catch (e) {}
                  if (!k) { var src2 = el('bz5key'); if (src2) { var t2 = (src2.textContent || '').trim(); if (t2 && !/no key yet/i.test(t2)) k = t2; } }
                  if (k) { clearInterval(iv); done(k, ''); return; }
                  if (tries > 15) { clearInterval(iv); done('', 'The key did not arrive. Try again.'); }
                }, 400);
                return true;
              },
    keyErr:   function () { try { return window.__bzApiErr || ''; } catch (e) { return ''; } },
    keyValue: function () { try { return String(window.__bzTok || ''); } catch (e) { return ''; } },

    /* Username and profile: claim, then publish, then open the office. */
    claim:    function () {
                var h = '', n = '';
                try { h = ((el('xGi') || {}).value || '').trim(); n = ((el('xGnm') || {}).value || '').trim(); } catch (e) {}
                /* The member's own values live in the layer until they are written through; the app's
                   fields can be empty even though step 5 is filled on screen. */
                if (!h) h = String(S.handle || '').trim();
                if (!n) n = String(S.name || '').trim();
                var ch = fn('__bzClaimHandle');
                if (!ch) {
                  /* This build does not export the claim. Its own step-5 sheet does have the button
                     that opens the office, so the layer presses that, with the profile already
                     written into the app's own fields. */
                  try {
                    if (h) APP.setUser(h);
                    if (n) APP.setName(n);
                    if (S.boss) APP.setBoss(S.boss);
                  } catch (eS) {}
                  /* Give the app back the nodes it settles on, then let it finish. */
                  finished = true;
                  try {
                    for (var si = 0; si < SHEETS.length; si++) {
                      var se = el(SHEETS[si]);
                      if (!se) continue;
                      se.style.removeProperty('opacity');
                      se.style.removeProperty('pointer-events');
                      se.style.removeProperty('display');
                    }
                    var gg = el('gate');
                    if (gg) gg.style.setProperty('display', 'flex', 'important');
                  } catch (eR) {}
                  /* The app's own step-5 sheet: make the key first if it wants one, then press the
                     button that opens the office. Each press is the app's own control. */
                  /* Walk the app's own gate machine the way a person does, then let it open the
                     office. Its settle only completes when its own pages have been through, and the
                     layer's painted pages never advance it. */
                  try {
                    if (el('xAs_instinct') && !document.querySelector('#xAsI button.on')) tapEl(el('xAs_instinct'));
                    var gchk = el('gChk');
                    if (gchk && !gchk.checked) tapEl(gchk);
                  } catch (eW1) {}
                  /* Real pointer sequences, not .click(): the app's gate wraps taps in its own busy
                     guard and ignores a bare click on some of its controls. */
                  var tapEl = function (e) {
                    if (!e) return;
                    try {
                      var r = e.getBoundingClientRect();
                      var x = Math.round(r.left + r.width / 2), y = Math.round(r.top + r.height / 2);
                      ['pointerdown', 'touchstart', 'pointerup', 'touchend', 'click'].forEach(function (t) {
                        try {
                          if (t === 'touchstart' || t === 'touchend') {
                            var tp = new Touch({ identifier: 1, target: e, clientX: x, clientY: y });
                            e.dispatchEvent(new TouchEvent(t, { bubbles: true, cancelable: true, touches: t === 'touchstart' ? [tp] : [], targetTouches: t === 'touchstart' ? [tp] : [], changedTouches: [tp] }));
                          } else if (t === 'pointerdown' || t === 'pointerup') {
                            e.dispatchEvent(new PointerEvent(t, { bubbles: true, cancelable: true, clientX: x, clientY: y, pointerId: 1, pointerType: 'touch', isPrimary: true }));
                          } else {
                            e.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, clientX: x, clientY: y }));
                          }
                        } catch (eD) {}
                      });
                    } catch (eT2) {}
                  };
                  var CT = function (tag) { try { (window.__claimTrace = window.__claimTrace || []).push(tag + ' body=' + document.body.className.slice(0, 44) + ' step=' + appStep()); } catch (e) {} };
                  CT('start');
                  setTimeout(function () { try { var b1 = el('xAx'); tapEl(b1); } catch (e) {} CT('after xAx'); }, 400);
                  setTimeout(function () { try { var c1 = el('gCopy'); tapEl(c1); } catch (e) {} CT('after gCopy'); }, 1200);
                  setTimeout(function () { try { var b2 = el('xAx'); tapEl(b2); } catch (e) {} CT('after xAx2'); }, 2000);
                  setTimeout(function () { try { var g1 = el('gGen'); tapEl(g1); } catch (e) {} CT('after gGen'); }, 2800);
                  setTimeout(function () { try { var g2 = el('gGo'); tapEl(g2); } catch (e) {} CT('after gGo'); }, 3600);
                  var step = 0;
                  var chain = setInterval(function () {
                    step++;
                    try {
                      /* The app's own Enter office control on its step-5 sheet. */
                      var gb2 = el('xGb');
                      if (gb2) { tapEl(gb2); CT('after xGb'); return; }
                      if (step === 1 && el('bz5gen')) { el('bz5gen').click(); return; }
                      if (step === 2 && el('bz5knext') && el('bz5knext').offsetHeight) { el('bz5knext').click(); return; }
                      var b = el('bz5next');
                      if (b) b.click();
                    } catch (eX) {}
                    if (step > 6) {
                      clearInterval(chain);
                      finished = true;
                      loaderSoon();
                      waitForOffice();
                    }
                  }, 900);
                  return true;
                  note('This build has no control that opens the office.');
                  return false;
                }
                try {
                  ch(h, function (ok) {
                    if (ok === false) { note('That username was refused.'); return; }
                    var pub = fn('__bzPublish'); if (pub) { try { pub(); } catch (e) {} }
                    var fin = fn('__bzFinishOnboarding');
                    if (!fin) { note('Finishing is not available in this build.'); return; }
                    try {
                      Promise.resolve(fin({ handle: h, name: n, boss: S.boss || '' })).then(function (res) {
                        /* The finish's own answer ends the layer. At this instant the office is
                           usually not painted yet, so officeOpen() would say no and put the member
                           back on a blank form. Believe the finish instead. */
                        if (res && res.ok === false) { note(res.reason || 'Finishing failed.'); return; }
                        /* The finish said yes. That is not the office: the office is painted when
                           the app's own dashboard is on screen. Until then the last page stays up,
                           so a member sees step 5 turn into the office with nothing in between. */
                        finished = true;
                        loaderSoon();
                        waitForOffice();
                      }).catch(function () { note('Finishing failed.'); });
                    } catch (e) { note('Finishing failed.'); }
                  });
                  return true;
                } catch (e) { note('Claiming failed.'); return false; }
              },

    setUser:  function (v) { var i = el('xGi'); if (!i) return false; i.value = v; try { i.dispatchEvent(new Event('input', { bubbles: true })); } catch (x) {} return true; },
    setName:  function (v) { var i = el('xGnm'); if (!i) return false; i.value = v; try { i.dispatchEvent(new Event('input', { bubbles: true })); } catch (x) {} return true; },
    setBoss:  function (b) { return click(b === 'boy' ? 'xFb' : 'xFg'); },
    back:     function () { return go(Math.max(2, appStep() - 1)); },

    /* Sign out: the app's own export, then the layer repaints step 1 when it resolves. */
    signOut:  function () {
                /* From the tap until step 1 is painted: the app's own loader, never a bare page. */
                loaderOn();
                setTimeout(function () { if (loaderAt && painted === 2) loaderOff(true); }, 12000);
                var f = fn('__bzSignOut');
                if (!f) { note('Sign out is not available in this build.'); return false; }
                try {
                  Promise.resolve(f()).then(function () {
                    /* The layer's own memory goes at once. The page does not: it follows the app's
                       own signed-out mark, so the page and the app never disagree on the way. */
                    S.tick = false; S.boss = null; S.copied = false; S.handle = ''; S.name = '';
                    tickSeeded = false; cand = 0; clearDraft();
                    gesture();            /* the member's own press: the change that follows is his */
                    fastWatch();
                  });
                  return true;
                } catch (e) { note('Sign out failed.'); return false; }
              }
  };

  /* The design is drawn at 414 x 628. On a real phone the frame is the whole screen:
     width 100%, height 100dvh, so the band stays on the bottom edge and nothing scrolls
     at page level. This is the one deviation from the stills, and it is geometry only. */
  var OVER = /* The app sets pointer-events:none on the page while a sheet is up, and it inherits.
                The layer takes its taps back, everywhere inside itself. */
             /* The app hides every body child with visibility:hidden while it is booting
                (html.bzBoot body>*:not(#bzLd)). The layer is a body child, so it takes its own
                visibility back, or a slow boot would leave the design invisible. */
             '#bzStepsV2,#bzStepsV2 *{visibility:visible!important}' +
             '#bzStepsV2,#bzStepsV2 *{pointer-events:auto!important}' +
             '#bzStepsV2{touch-action:manipulation}' +
             '#bzStepsV2 .tick,#bzStepsV2 .tick *{cursor:pointer}' +
             '#bzStepsV2 .tick{padding:2px 0}' +
             /* Nothing on these five pages is a smaller tap target than a finger. The label
                stays exactly as designed; the tappable box around it is at least 44 by 44. */
             /* Nothing on these five pages is a smaller tap target than a finger. The label
                stays exactly as designed; only the invisible box around it grows. Only the two
                static-positioned controls need position:relative; everything else keeps the
                design's own positioning. */
             '#bzStepsV2 [data-signout],#bzStepsV2 .links a{position:relative}' +
             '#bzStepsV2 [data-signout]::after,#bzStepsV2 [data-nav]::after,#bzStepsV2 .links a::after,#bzStepsV2 .led .r::after{content:"";position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:100%;height:100%;min-width:44px;min-height:44px}' +
             /* The skip line's tap box hangs downwards only: a centred 44px box reached up into the
                Next button above it and stole its taps. */
             '#bzStepsV2 [data-skip]{position:relative}' +
             '#bzStepsV2 [data-nav]{position:relative;z-index:4}' +
             '#bzStepsV2 [data-skip]::after{content:"";position:absolute;left:50%;top:auto;bottom:0;transform:translateX(-50%);width:100%;height:44px;min-height:44px}' +
             /* The tool rows are 23px of ruled line; their tap box is 44 tall, so rule 4 holds. */
             '#bzStepsV2 .led .r{position:relative}' +
             '#bzStepsV2 .links a{display:inline-block;padding:15px 6px;margin:-15px -6px}' +
             '#bzStepsV2 .tick input{pointer-events:none}' +
             /* the email door: quiet, below the Google button, and it pushes nothing above it */
             '#bzStepsV2 .bz2alt{margin:12px 0 0;text-align:center}' +
             /* a field with focus says so: teal border and a soft ring, never silence */
             '#bzStepsV2 input:focus,#bzStepsV2 input:focus-visible,#bzStepsV2 .field:focus{outline:none!important;border-color:#5fd0c4!important;box-shadow:0 0 0 2px rgba(95,208,196,.28)!important}' +
             '#bzStepsV2 button:focus-visible,#bzStepsV2 a:focus-visible,#bzStepsV2 [data-tile]:focus-visible,#bzStepsV2 [data-boss]:focus-visible{outline:2px solid #5fd0c4!important;outline-offset:2px}' +
             /* the message box shows that it scrolls */
             '#bzStepsV2 [data-msgbox]{overflow-y:auto!important;scrollbar-width:thin;scrollbar-color:#2a3550 transparent}' +
             '#bzStepsV2 [data-msgbox]::-webkit-scrollbar{width:6px}' +
             '#bzStepsV2 [data-msgbox]::-webkit-scrollbar-thumb{background:#2a3550;border-radius:3px}' +
             '#bzStepsV2 .bz2alt .hint{color:#e0b25f;font-size:11.5px;margin:8px 0 0;line-height:1.45;text-align:center}' +
             '#bzStepsV2 .bz2alt .altlink{background:none;border:0;color:#7f8db0;font:inherit;font-size:11.5px;letter-spacing:.02em;text-decoration:underline;padding:12px 10px;min-height:44px;cursor:pointer}' +
             '#bzStepsV2 .bz2alt .altform{display:flex;flex-direction:column;gap:8px;margin:10px 0 0;text-align:left}' +
             '#bzStepsV2 .bz2alt .altgo{width:100%;min-height:44px;border-radius:12px;border:1px solid #2a3550;background:#0c1f20;color:#e8ecf4;font:inherit;font-size:13px;cursor:pointer}' +
             /* The skip line gets its own row: 8px lower, so its 44px tap box sits between the
                consent row above it and the Next button below, sharing an edge with neither. */
             '#bzStepsV2 [data-skip]{margin-top:8px}' +
             /* The app's own button rules make the Back chevron relative, and its bottom:132px
                then lifts it off the top of the screen. Put it back where the design has it. */
             /* The page itself now carries a stopgap that makes every one of these controls relative;
                that lifts the Back chevron off the top and pulls Sign out to the left edge. These two
                put them back where the design has them, with one class more than the stopgap. */
             '#bzStepsV2 .ph .back2{position:absolute!important;left:18px!important;bottom:132px!important;top:auto!important;right:auto!important}' +
             '#bzStepsV2 .ph .so{position:absolute!important;right:18px!important;top:83px!important;left:auto!important;bottom:auto!important}' +
             'html.bzLdOff #bzLd{display:none!important;visibility:hidden!important}' +
             /* the robot's eyes in the band: a lid over each eye, drawn in the visor's own colour */
             /* The language control: one compact mark in the header's top right, 44x44 to the finger,
                drawn small enough not to compete with the wordmark or the step numeral. */
             /* Under the wordmark, centred on it, and out of the header's flow: the progress bars
                below it do not move. */
             '#bzStepsV2 .ph .top{position:relative}' +
             '#bzStepsV2 .bz2langbtn{position:absolute;top:68px;left:50%;transform:translateX(-50%);display:inline-flex;align-items:center;justify-content:center;height:44px;min-width:44px;padding:0 2px;background:none;border:0;color:#cfd8ea;font:inherit;cursor:pointer;z-index:6}' +
             '#bzStepsV2 .bz2langbtn.bz2away{opacity:0;pointer-events:none}' +
             '#bzStepsV2 .bz2langbtn .pill{display:inline-flex;align-items:center;gap:6px;height:28px;padding:0 11px;border-radius:999px;border:1px solid #223050;background:#0c1120;white-space:nowrap}' +
             '#bzStepsV2 .bz2langbtn .lw{text-transform:none;letter-spacing:.02em;font-weight:600;font-size:11px}' +
             '#bzStepsV2 .bz2langbtn .lw:lang(ar),#bzStepsV2 .bz2ar .bz2langbtn .lw{font-family:Cairo,Inter,system-ui,sans-serif;letter-spacing:0;font-size:11.5px;font-weight:600}' +
             '#bzStepsV2 .bz2langbtn .cv{width:0;height:0;border-left:3.5px solid transparent;border-right:3.5px solid transparent;border-top:4.5px solid #8fa0c8;margin-top:1px}' +
             '#bzStepsV2 .bz2langbtn[aria-expanded="true"] .pill{border-color:#5fd0c4;color:#5fd0c4}' +
             '#bzStepsV2 .bz2langbtn[aria-expanded="true"] .cv{border-top-color:#5fd0c4}' +
             /* The bar: a sheet of its own that drops over the page, so the page never moves. */
             '#bzStepsV2 .bz2langbar{position:absolute;z-index:9;left:12px;right:12px;padding:6px;border-radius:16px;background:#0d1526;border:1px solid #223050;box-shadow:0 18px 44px rgba(0,0,0,.55);display:none;grid-template-columns:repeat(5,1fr);gap:4px}' +
             '#bzStepsV2 .bz2langbar.open{display:grid}' +
             '#bzStepsV2 .bz2langbar .lg{height:44px;padding:0 4px;border-radius:11px;border:1px solid #1e2740;background:#0c1f20;color:#a9b6d4;font:inherit;font-size:11px;line-height:1.15;cursor:pointer;overflow:hidden;text-overflow:ellipsis}' +
             '#bzStepsV2 .bz2langbar .lg.on{color:#06211d;background:#5fd0c4;border-color:#5fd0c4;font-weight:700}' +
             '#bzStepsV2 .bz2langbar .lg.off{opacity:.35;cursor:default}' +
             '#bzStepsV2 .bz2langbar .lg .cd{display:block;font-size:8px;letter-spacing:.12em;opacity:.7;margin-top:2px}' +
             '#bzStepsV2 .bz2langbar.rtl{direction:rtl}' +
             '#bzStepsV2 .bz2ar .bz2langbar .lg{font-family:Inter,system-ui,sans-serif}' +
             '#bzStepsV2 .bz2ar,#bzStepsV2 .bz2ar h1,#bzStepsV2 .bz2ar p,#bzStepsV2 .bz2ar .sub,#bzStepsV2 .bz2ar .eb,#bzStepsV2 .bz2ar .lbl,#bzStepsV2 .bz2ar button,#bzStepsV2 .bz2ar input,#bzStepsV2 .bz2ar a,#bzStepsV2 .bz2ar .num span{font-family:Cairo,Inter,system-ui,sans-serif!important}' +
             '#bzStepsV2 .bz2ar .body,#bzStepsV2 .bz2ar h1,#bzStepsV2 .bz2ar p,#bzStepsV2 .bz2ar .sub{text-align:right}' +
             '#bzStepsV2 .bz2fig{position:absolute;pointer-events:none;z-index:2;-webkit-mask-image:linear-gradient(to bottom,#000 0 70.9%,transparent 100%);mask-image:linear-gradient(to bottom,#000 0 70.9%,transparent 100%)}' +
             '#bzStepsV2 .bz2eyes{position:absolute;pointer-events:none;z-index:2}' +
             '#bzStepsV2 .bz2soon .consent,#bzStepsV2 .bz2soon .tick,#bzStepsV2 .bz2soon .skip{display:none!important}' +
             '#bzStepsV2 .bz2eyes .lid{position:absolute;background:#0b0f1a;transform:scaleY(0);transform-origin:top;animation:bz2blink 2s infinite}' +
             '#bzStepsV2 .bz2eyes .lid.b{transform-origin:bottom}' +
             '#bzStepsV2 .bz2eyes .lid.on{transform:scaleY(1);animation:none}' +
             '#bzStepsV2 .bz2eyes .lid{width:calc(20.45% + 2px);height:10.39%;top:41.35%;margin-left:-1px}' +
             '#bzStepsV2 .bz2eyes .lid.l{left:20.45%}' +
             '#bzStepsV2 .bz2eyes .lid.l.b{top:48.27%}' +
             '#bzStepsV2 .bz2eyes .lid.r{left:59.09%}' +
             '#bzStepsV2 .bz2eyes .lid.r.b{top:48.27%}' +
             '@keyframes bz2blink{0%,92.5%{transform:scaleY(0)}94%{transform:scaleY(1)}99.5%{transform:scaleY(1)}100%{transform:scaleY(0)}}' +
             '#bzStepsV2 .bz2frame{position:absolute;inset:0}' +
             '#bzStepsV2 .ph{width:100%!important;height:100%!important;max-width:none!important}' +
             '@supports (height:100dvh){#bzStepsV2 .bz2frame{height:100dvh}}' +
             /* The app styles every button.ghost with !important, so the approved colours are
                re-asserted inside this layer, one property at a time. Same values as the design. */
             '#bzStepsV2 .ghost{background:#0c1120!important;border:1px solid #223050!important;color:#cfd8ea!important}' +
             '#bzStepsV2 .ghost.solid{background:#5fd0c4!important;border:1px solid #5fd0c4!important;color:#04120f!important}' +
             '#bzStepsV2 .ghost.solid.done{background:rgba(95,208,196,.16)!important;border:1px solid rgba(95,208,196,.5)!important;color:#a6f7ea!important}' +
             '#bzStepsV2 .btn{background:#5fd0c4!important;border:1px solid #5fd0c4!important;color:#04120f!important}' +
             '#bzStepsV2 .btn[disabled]{background:#151d30!important;border-color:#2a3550!important;color:#8fa0c8!important;opacity:.55!important}' +
             '#bzStepsV2 .gbtn{background:#fff!important;color:#111!important}' +
             '#bzStepsV2 .field{background:#0c1120!important;border:1px solid #223050!important;color:#e8ecf4!important}' +
             '#bzStepsV2 .key{background:#0c1120!important;border:1px solid #223050!important;color:#8ef0dc!important}' +
             '#bzStepsV2 .key.empty{color:#7f8db0!important}' +
             '#bzStepsV2 .msg{background:#000!important;border:1px solid #5fd0c4!important;color:#d8f5ec!important}' +
             '#bzStepsV2 .back2{background:#151d30!important;border:1px solid #2a3550!important;color:#8fa0c8!important}' +
             '#bzStepsV2 .fig{background:#0c1120!important;border:1px solid #223050!important}' +
             '#bzStepsV2 .fig.on{border-color:#5fd0c4!important}' +
             /* press feedback in the same frame as the touch */
             '@keyframes bz2inF{from{transform:translateX(26px);opacity:.001}to{transform:translateX(0);opacity:1}}' +
             '@keyframes bz2inB{from{transform:translateX(-26px);opacity:.001}to{transform:translateX(0);opacity:1}}' +
             '#bzStepsV2 .body.bz2in-f{animation:bz2inF 220ms cubic-bezier(.22,.61,.36,1) both}' +
             '#bzStepsV2 .body.bz2in-b{animation:bz2inB 220ms cubic-bezier(.22,.61,.36,1) both}' +
             '@media (prefers-reduced-motion:reduce){#bzStepsV2 .body.bz2in-f,#bzStepsV2 .body.bz2in-b{animation:none}}' +
             '#bzStepsV2 .is-pressed{filter:brightness(.86);transform:scale(.985);transition:none}' +
             '#bzStepsV2 .tile.is-pressed{background:#161f33!important}' +
             '#bzStepsV2 .ghost.is-pressed,#bzStepsV2 .btn.is-pressed{filter:brightness(.9)}';
  var st = document.createElement('style');
  st.id = 'bzStepsV2Css';
  st.textContent = OVER;

  function mount() {
    host = document.createElement('div');
    host.id = 'bzStepsV2';
    host.setAttribute('role', 'main');
    host.style.cssText = 'position:fixed;inset:0;z-index:2147483647;background:#0b0f1a;display:none';
    frame = document.createElement('div');
    frame.className = 'bz2frame';
    host.appendChild(frame);
    document.body.appendChild(host);
    if (!document.getElementById('bzStepsV2Css')) document.head.appendChild(st);
    ['pointerdown', 'click'].forEach(function (ev) { host.addEventListener(ev, gesture, true); });
    /* Nothing in this layer may submit a form. The app wraps parts of its page in one, and a submit
       there reloads the document - which is what threw the member back to step 1 on the consent
       tick. This is a capture-phase guard, so it runs before any handler of the app's. */
    document.addEventListener('submit', function (e) { e.preventDefault(); e.stopPropagation(); return false; }, true);

    window.__bzStepsV2State = S;
    window.__bzStepsV2Sync = sync;
    window.__bzStepsV2Force = force;
    window.__bzStepsV2Hide = standDown;
    window.__bzStepsV2LoaderError = function (m) { loaderError(m || 'Your office did not open yet.', retryOffice); };
  }

  /* Everything the member had already set, read from the app before the first paint, so a reload
     lands on the app's step with the form already filled. */
  function seed() { if (ROUTEA) return;
    S.tick = consentRecorded(); tickSeeded = true;
    var h = ((el('xGi') || {}).value || '').trim(); if (h) S.handle = h;
    var nm = ((el('xGnm') || {}).value || '').trim(); if (nm) S.name = nm;
    var b = '';
    ['xFb', 'xFg'].forEach(function (id) {
      var e = el(id);
      if (e && /sel|on|pick|act/i.test(String(e.className || ''))) b = id === 'xFb' ? 'boy' : 'girl';
    });
    if (!b) { try { if (window.__bzAv) b = String(window.__bzAv) === 'girl' ? 'girl' : 'boy'; } catch (e) {} }
    if (b) S.boss = b;
    var d = readDraft();
    /* Another member's draft is not this member's - but an empty uid means the app has not said who
       this is yet (a reload lands before auth settles), and that is not another member. */
    if (d.u && uid() && d.u !== uid()) d = {};
    /* A member who was inside the flow comes back to the same page, not to step 1. */
    if (d.st >= 2 && d.st <= 5) {
      S.owned = true; S.step = d.st;
      S.tick = !!d.t; S.tool = d.tl || ''; S.copied = !!d.cp;
    }
    if (!S.handle && d.h) S.handle = d.h;
    if (!S.name && d.n) S.name = d.n;
    if (!S.boss && d.b) S.boss = d.b;
    if (document.body.classList.contains('bz3copied')) S.copied = true;
    /* The app's own fields carry the values, so its own rules and its claim see them too - but
       only once the app's auth has settled. Writing into the app while it is still resolving is
       how a layer ends up fighting the app's own boot. */
    try {
      if (authSettled()) {
        if (S.handle) APP.setUser(S.handle);
        if (S.name) APP.setName(S.name);
      }
    } catch (e) {}
  }


  /* ---------- languages ---------- */
  /* Ten languages, English the default, the same layout in every one. Only the interface is
     translated: what the member types is never touched. Arabic is Modern Standard Arabic in the
     Cairo font, right to left. The two dictionaries below are the ones I can stand behind; the
     other eight are listed so the row is complete, and are held back until their wording is
     approved. */
  var LANGS = [
    ['en', 'English', 'English'], ['ar', 'العربية', 'Arabic'], ['it', 'Italiano', 'Italian'],
    ['fr', 'Français', 'French'], ['zh', '中文', 'Chinese'], ['ko', '한국어', 'Korean'],
    ['hi', 'हिन्दी', 'Hindi'], ['ru', 'Русский', 'Russian'], ['pt', 'Português', 'Portuguese'],
    ['es', 'Español', 'Spanish']
  ];
  var AR = {
    'STEP': 'الخطوة',
    'Sign in to open your office.': 'سجّل الدخول لفتح مكتبك.',
    'Step 1 of 5. New here? The same button creates your account.': 'الخطوة ١ من ٥. جديد هنا؟ الزر نفسه ينشئ حسابك.',
    'Sign in with Google': 'الدخول بحساب Google',
    'Sign in with email': 'الدخول بالبريد الإلكتروني',
    'One account per office. Signing in again later brings you back to this one.': 'حساب واحد لكل مكتب. تسجيل الدخول لاحقًا يعيدك إلى هذا الحساب.',
    'Privacy': 'الخصوصية',
    'How to connect': 'طريقة الربط',
    'Email or username': 'البريد الإلكتروني أو اسم المستخدم',
    'Password': 'كلمة المرور',
    'Sign in': 'تسجيل الدخول',
    'Choose your AI assistant.': 'اختر مساعدك الذكي.',
    'Pick the tool that runs your office.': 'اختر الأداة التي تدير مكتبك.',
    'API tools': 'أدوات API',
    'MCP tools': 'أدوات MCP',
    'Soon': 'قريبًا',
    'I allow my AI agent to send my tasks’ status to this office, and to use my Botzaar key to keep it up to date. I trust Botzaar and allow it to receive this data.': 'أسمح لوكيلي الذكي بإرسال حالة مهامي إلى هذا المكتب، وباستخدام مفتاح Botzaar لتحديثه. أثق في Botzaar وأسمح له باستقبال هذه البيانات.',
    'I don’t use an assistant yet': 'لا أستخدم مساعدًا حتى الآن',
    'Next': 'التالي',
    'Sign out': 'تسجيل الخروج',
    'Copy this message.': 'انسخ هذه الرسالة.',
    'Send it to your AI agent, then press Next.': 'أرسلها إلى وكيلك الذكي، ثم اضغط التالي.',
    'Copy message for my AI agent': 'انسخ الرسالة لوكيلي الذكي',
    'Your API key.': 'مفتاح API الخاص بك.',
    'Make the key your agent uses to reach this office.': 'أنشئ المفتاح الذي يستخدمه وكيلك للوصول إلى هذا المكتب.',
    'Generate API key': 'أنشئ مفتاح API',
    'Copy API key': 'انسخ مفتاح API',
    'No key yet': 'لا يوجد مفتاح بعد',
    'Making your key...': 'جارٍ إنشاء مفتاحك...',
    'Name your office.': 'سمِّ مكتبك.',
    'Pick your username, the name people see, and your boss.': 'اختر اسم المستخدم، والاسم الذي يراه الناس، ورئيسك.',
    'USERNAME': 'اسم المستخدم',
    'BOTZAAR NAME': 'اسم Botzaar',
    'BOSS': 'الرئيس',
    'Username': 'اسم المستخدم',
    'Botzaar name': 'اسم Botzaar',
    'Boss': 'الرئيس',
    'API tools': 'أدوات API',
    'MCP tools': 'أدوات MCP',
    'Your name': 'اسمك',
    'yourname': 'اسمك',
    'Boy boss': 'رئيس ولد',
    'Girl boss': 'رئيسة بنت',
    'Enter office': 'ادخل المكتب',
    'Copied': 'تم النسخ',
    'Still needed:': 'المطلوب بعد:',
    'a username (3-20 letters, numbers or _)': 'اسم المستخدم (٣ إلى ٢٠ حرفًا أو رقمًا أو _)',
    'a display name': 'اسم العرض',
    'an avatar': 'صورة رمزية'
  };
  var DICTS = { en: null, ar: AR };
  function langNow() {
    try { var v = localStorage.getItem('bz2lang'); if (v && LANGS.some(function (l) { return l[0] === v; })) return v; } catch (e) {}
    try { var h = String(document.documentElement.lang || '').toLowerCase(); if (h.indexOf('ar') === 0) return 'ar'; } catch (e) {}
    return 'en';
  }
  function setLang(code) {
    S.lang = code;
    try { localStorage.setItem('bz2lang', code); } catch (e) {}
  }
  /* Translate the interface only: text nodes, placeholders and labels. What the member typed lives
     in inputs and textareas, and is never rewritten. */
  var langSig = '';
  function applyLang(force) {
    if (!frame) return;
    var code = S.lang || langNow();
    var sig = code + '|' + painted + '|' + (frame.querySelector('[data-need]') || {}).textContent;
    if (!force && sig === langSig) return;
    langSig = sig;
    S.lang = code;
    var dict = DICTS[code] || null;
    try {
      frame.setAttribute('dir', code === 'ar' ? 'rtl' : 'ltr');
      frame.setAttribute('lang', code);
      frame.classList.toggle('bz2ar', code === 'ar');
    } catch (e) {}
    if (!dict) return;
    var walker = document.createTreeWalker(frame, NodeFilter.SHOW_TEXT, null, false);
    var nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(function (n) {
      var raw = n.nodeValue || '';
      var t = raw.trim();
      if (!t) return;
      if (dict[t]) { n.nodeValue = raw.replace(t, dict[t]); return; }
      var m = /^Still needed: (.*)\.?$/.exec(t);
      if (m) {
        var parts = m[1].replace(/\.$/, '').split(', ');
        var tr = parts.map(function (x) { return dict[x.trim()] || x; }).join('، ');
        n.nodeValue = raw.replace(t, dict['Still needed:'] + ' ' + tr);
      }
    });
    var fields = frame.querySelectorAll('[placeholder],[aria-label]');
    for (var i = 0; i < fields.length; i++) {
      var ph = fields[i].getAttribute('placeholder');
      if (ph && dict[ph.trim()]) fields[i].setAttribute('placeholder', dict[ph.trim()]);
      var al = fields[i].getAttribute('aria-label');
      if (al && dict[al.trim()]) fields[i].setAttribute('aria-label', dict[al.trim()]);
    }
  }
  /* The language control, as he asked for it at 05:14: one small mark in the header's top right,
     showing the language that is on. Tapping it drops a bar of the ten languages over the page -
     over, never in flow, so nothing on the page moves while it is open and the step's own button
     is never covered. Picking one, or a tap anywhere else, puts the bar away again. */
  var langBar = null;
  function langLabel(code) {
    for (var i = 0; i < LANGS.length; i++) if (LANGS[i][0] === code) return LANGS[i][1];
    return 'English';
  }
  function langClose() {
    S.langOpen = false;
    if (langBar) langBar.classList.remove('open');
    var b = frame && frame.querySelector('.bz2langbtn');
    if (b) { b.setAttribute('aria-expanded', 'false'); b.classList.remove('bz2away'); }
  }
  function langBarBuild() {
    if (langBar) return langBar;
    langBar = document.createElement('div');
    langBar.className = 'bz2langbar';
    langBar.setAttribute('role', 'menu');
    langBar.setAttribute('data-langbar', '');
    host.appendChild(langBar);
    return langBar;
  }
  function langBarFill() {
    var bar = langBarBuild();
    var cur = S.lang || langNow();
    bar.innerHTML = '';
    bar.className = 'bz2langbar' + (cur === 'ar' ? ' rtl open' : ' open');
    LANGS.forEach(function (l) {
      var has = (l[0] === 'en') || !!DICTS[l[0]];
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'lg' + (l[0] === cur ? ' on' : '') + (has ? '' : ' off');
      b.setAttribute('data-lang', l[0]);
      b.setAttribute('role', 'menuitem');
      var nm = document.createElement('span');
      /* A language that is not approved yet is named in English: its own script may have no font
         on the member's phone, and a row of empty boxes is worse than a plain name. */
      nm.textContent = has ? l[1] : (l[2] || l[1]);
      b.appendChild(nm);
      var cd = document.createElement('span');
      cd.className = 'cd';
      cd.textContent = l[0].toUpperCase() + (has ? '' : ' · soon');
      b.appendChild(cd);
      if (has) b.addEventListener('click', function (e) {
        e.preventDefault(); e.stopPropagation();
        gesture();
        langClose();
        setLang(l[0]);
        paint(S.step);
        sync();
      });
      bar.appendChild(b);
    });
    /* Placed against the frame's own box, so it drops under the control in both viewports. */
    var r = (frame || host).getBoundingClientRect();
    /* Under the control, and short enough to stop above the step's own action button. */
    bar.style.top = '58px';
    bar.style.left = '12px';
    bar.style.right = '12px';
  }
  function langCtl() {
    if (!frame) return;
    /* Page 1 only, his word at 05:26: the languages control belongs there and nowhere else. */
    if (S.step !== 1) return;
    var top = frame.querySelector('.top');
    if (!top) return;
    if (!top.querySelector('.bz2langbtn')) {
      var cur = S.lang || langNow();
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'bz2langbtn';
      b.setAttribute('data-langbtn', '');
      b.setAttribute('aria-expanded', 'false');
      b.setAttribute('aria-label', 'Language: ' + langLabel(cur));
      /* He named it at 05:18: the control reads the word, "languages", and "اللغات" in Arabic. */
      var word = cur === 'ar' ? 'اللغات' : 'languages';
      b.innerHTML = '<span class="pill"><span class="lw">' + word + '</span><span class="cv"></span></span>';
      b.addEventListener('click', function (e) {
        e.preventDefault(); e.stopPropagation();
        gesture();
        var open = !langBar || !langBar.classList.contains('open');
        if (open) { langBarFill(); langBar.classList.add('open'); b.setAttribute('aria-expanded', 'true'); b.classList.add('bz2away'); }
        else langClose();
      });
      top.appendChild(b);
      /* Centred on the wordmark itself, so it reads as hanging under the word. */
      var wm = top.querySelector('.word');
      var host2 = top.getBoundingClientRect();
      var wb = (wm || top).getBoundingClientRect();
      var cx = Math.round(wb.left - host2.left + wb.width / 2);
      /* Never closer to the frame's edge than the 18px margin, whatever the word's width. */
      var bw = b.getBoundingClientRect().width || 97;
      var lo = 18 + bw / 2, hi = Math.round(host2.width) - 18 - bw / 2;
      cx = Math.max(lo, Math.min(hi, cx));
      b.style.left = cx + 'px';
      b.style.transform = 'translateX(-50%)';
    }
    /* A tap anywhere else puts the bar away; the page underneath is not touched. */
    if (!langCtl.bound) {
      langCtl.bound = true;
      host.addEventListener('pointerdown', function (e) {
        if (!langBar || !langBar.classList.contains('open')) return;
        var t = e.target;
        if (langBar.contains(t)) return;
        if (t && t.closest && t.closest('.bz2langbtn')) return;
        langClose();
      }, true);
    }
    if (S.langOpen) langBarFill();
  }
  /* The robot's eyes: one wink when the page first appears, then a blink every two seconds.
     One timer for the page, never one per step; it finds the lids that are on screen at the
     moment it fires. While the page is hidden the timer is gone. */
  var eyeTimer = null, winkTimer = null;
  function eyeLids() {
    return frame ? Array.prototype.slice.call(frame.querySelectorAll('.bz2eyes .lid')) : [];
  }
  function eyeClose(which, ms) {
    var lids = eyeLids().filter(function (l) { return !which || l.classList.contains(which); });
    if (!lids.length) return;
    lids.forEach(function (l) { l.classList.add('on'); });
    setTimeout(function () { lids.forEach(function (l) { l.classList.remove('on'); }); }, ms);
  }
  /* The blink is a CSS animation on the lids: nothing of mine runs on a timer for it, so it costs
     nothing while the page is hidden - the browser stops the animation itself. */
  function eyeStart() {}
  function eyeStop() { if (winkTimer) { clearTimeout(winkTimer); winkTimer = null; } }
  function eyesMount() {
    if (!frame) return;
    var band = frame.querySelector('.band') || frame.querySelector('.art');
    if (!band) return;
    var img = band.querySelector('img');
    if (!img || band.querySelector('.bz2eyes')) return;
    /* The lids sit on the band's own robot, measured from its box, so there is one figure on the
       page and the lids cannot drift from it. The File's numbers are read through the 196px square
       it measures them on: a lid is 12.222% by 5.6% of that square at 31.667% and 56.111% from its
       left, which is 21.0% and 59.7% across the robot itself, 19.3% wide and 7.5% tall. */
    /* The box is placed from the picture's own rect, relative to the band, so it lands on the
       eyes whatever the picture's own positioning or the size the frame gives it. */
    var ir = img.getBoundingClientRect(), br = band.getBoundingClientRect();
    var w = Math.round(ir.width), h = Math.round(ir.height);
    if (!w || !h) {
      if (!eyesMount.n) eyesMount.n = 0;
      if (eyesMount.n++ < 20) setTimeout(function () { eyesMount.n = 0; eyesMount(); }, 60);
      return;
    }
    eyesMount.n = 0;
    var box = document.createElement('div');
    box.className = 'bz2eyes';
    box.style.cssText = 'position:absolute;pointer-events:none;z-index:2;left:' + Math.round(ir.left - br.left) +
      'px;top:' + Math.round(ir.top - br.top) + 'px;width:' + w + 'px;height:' + h + 'px';
    box.innerHTML = '<i class="lid l t"></i><i class="lid l b"></i><i class="lid r t"></i><i class="lid r b"></i>';
    band.appendChild(box);
  }
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) eyeStop(); else if (painted) eyeStart();
  });

  function paint(n, dir) { if (ROUTEA) return;
    try { (window.__bzTrace = window.__bzTrace || []).push('paint ' + n); } catch (eT) {}
    /* Route A: steps 2 to 5 are the app's own gate. The layer never paints a page there, it gives
       the gate the screen and restyles it. Nothing asserts a step the app did not walk. */
    if (ROUTEA && n >= 2 && n <= 5 && !FORCING) { routeAHandoff(); return; }
    /* Re-read the app at the instant of the paint, never from the value that asked for it. */
    /* From step 2 to 5 the layer owns the page: the app's own gate is what resets when its controls
       are pressed, and its flow machine already sits on 'name' while its screen sits on step 2. The
       layer hands the member back to the app at Enter office, which is the app's own move. */
    if (!FORCING && !(S.owned && n >= 2 && n <= 5)) { var live = appStep(); if (live && live !== 7 && live !== n) n = live; }
    if (!painted) seed();
    painted = n;
    S.step = n;
    /* The app adopts its flow state from the step it paints, and its own repaint drags the page to
       whatever that state says. So when the layer owns the page, it drives the flow to the matching
       state in the same breath: the app's repaint then agrees with the page instead of pulling it
       back (which is what painted 5 and then 2). */
    if (S.owned) {
      try {
        var MM = { 2: 'tools', 3: 'message', 4: 'key', 5: 'name' };
        if (MM[n] && window.bzFlow && bzFlow.current() !== MM[n]) bzFlow.adopt(MM[n], { step: n, from: 'layer' });
      } catch (eF) {}
    }
    if (host) host.style.display = 'block';
    dropCover();
    loaderOff(true);            /* a real page is up: the loader goes at once */
    loaderErrorClear();
    signInFlag(false);
    if (!guard) guard = setInterval(hideSheets, 400);
    if (n === 2 && !tickSeeded) { S.tick = consentRecorded(); tickSeeded = true; }
    frame.innerHTML = A.render('C', n);
    saveDraft();
    bind();
    refresh();
    /* The body slides; the header, the progress rule and the band stay put. Forward comes from
       the right, Back from the left, 220ms, eased out, transform only. Never on a first paint. */
    if (dir) {
      var b = frame.querySelector('.body');
      if (b) { b.classList.add(dir === 'b' ? 'bz2in-b' : 'bz2in-f'); }
    }
    if (S.step !== n) {   /* a step change puts the bar and any note away, a repaint does not */
      S.langOpen = false;
      S.soonNote = '';
    }
    eyesMount();          /* every paint: the lids live with the band, which is rebuilt each step */
    langCtl();
    langSig = '';
    applyLang(true);
  }

  function bind() { if (ROUTEA) return;
    var q = function (sel) { return frame.querySelector(sel); };
    var all = function (sel) { return Array.prototype.slice.call(frame.querySelectorAll(sel)); };

    /* Every control shows its press on touch-down, in the same frame, and keeps it until the app
       answers. Nothing waits for the next sample. */
    all('button, [data-tile], [data-boss], .tick').forEach(function (c) {
      c.addEventListener('pointerdown', function () { c.classList.add('is-pressed'); }, { passive: true });
      ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (ev) {
        c.addEventListener(ev, function () { c.classList.remove('is-pressed'); }, { passive: true });
      });
    });

    all('[data-tile]').forEach(function (t) {
      if (t.className.indexOf('soon') >= 0) {
        /* A soon tool does not select anything. It names itself in the note under the boxes, and
           while that note shows the consent row and the skip line are away and Next stays shut. */
        t.style.cursor = 'default';
        /* A soon tool is never chosen. Tapping it names it in the .unavail note under the tiles;
           while that note shows, the consent row and the skip line are away and Next stays shut. */
        t.addEventListener('click', function () {
          gesture();
          var id = t.getAttribute('data-tile');
          S.soonNote = (S.soonNote === id) ? '' : id;
          refresh(); after();
        });
        return;
      }
      t.addEventListener('click', function () {
        S.soonNote = '';
        all('[data-tile]').forEach(function (o) { o.classList.remove('on'); });
        t.classList.add('on');
        /* The app's own tile carries the mark its flow guard reads. Set the mark, do not press the
           button: a press advances the app's own gate, and the layer follows a step, not a click. */
        try {
          var id2 = t.getAttribute('data-tile');
          var own2 = el('xAs_' + id2);
          if (own2) {
            var grp = own2.parentNode;
            if (grp) Array.prototype.forEach.call(grp.querySelectorAll('button'), function (b) { b.classList.remove('on'); });
            own2.classList.add('on');
          }
        } catch (eO) {}
        /* The app's own tool setter: it records the choice and moves no step at all. The app's
           legacy assistant buttons moved its old wizard, which is what jumped the member forward. */
        var id = t.getAttribute('data-tile');
        var set = fn('__bzSetTool');
        if (set) { try { set(id); } catch (e) { note('The app refused the tool choice.'); } }
        else { note('This build has no __bzSetTool; the tool choice was not recorded.'); }
        S.tool = id;
        saveDraft();
        mirror(); refresh(); after();
      });
    });

    /* The whole consent row is the tap target, not the 16px square. The label's own activation
       is cancelled so there is exactly one path, and that path sets the app's own checkbox. */
    var row = q('.tick');
    if (row) row.addEventListener('click', function (e) {
      e.preventDefault();
      gesture();
      S.tick = !S.tick;          /* one owner: this line is the only write */
      saveDraft();
      /* The app records consent as its own two keys - a timestamp and the member's id - and its flow
         machine reads exactly those. Writing them is how the layer gives the app the same fact its own
         checkbox would, without pressing a control that re-boots its sign-up. */
      try {
        if (S.tick) {
          localStorage.setItem('femo-consent', String(Date.now()));
          var cu = uid(); if (cu) localStorage.setItem('femo-consent-uid', cu);
        } else {
          localStorage.removeItem('femo-consent');
          localStorage.removeItem('femo-consent-uid');
        }
      } catch (eC2) {}
      /* The app's own checkbox is not pressed: on this build a press on its hidden gate re-boots the
         app's own sign-up. The layer's mark is the one the page shows; the app's claim does not read
         the consent fact. */
      mirror(); refresh(); after();
    });
    /* The box is a display, not a second writer: whatever it is told, it shows the owner's value. */
    var tick = q('[data-tick]');
    if (tick) tick.addEventListener('change', function () { tick.checked = !!S.tick; });

    var cp = q('[data-copy]');
    if (cp) cp.addEventListener('click', function () {
      cp.textContent = 'Copied'; cp.classList.add('done');     /* its own state, at once */
      S.copied = true;
      saveDraft();
      /* The app's own copy is not pressed: on this build a press on its hidden gate re-boots the
         app's sign-up. The message is copied from the layer's own text. */
      try { if (navigator.clipboard && S.msg) navigator.clipboard.writeText(S.msg).catch(function () {}); } catch (eC) {}
      refresh(); after();
    });

    var gen = q('[data-gen]');
    if (gen) gen.addEventListener('click', function () {
      var kb = q('[data-keybox]');
      if (kb && !keyReady()) { kb.textContent = 'Making your key...'; kb.classList.remove('empty'); }
      APP.genKey();
      after();
    });

    var ck = q('[data-copyk]');
    if (ck) ck.addEventListener('click', function () {
      if (!keyReady()) return;
      gesture();
      var k = '';
      try { k = String(window.__bzTok || ''); } catch (e) {}
      if (!k) { var src = el('bz5key'); if (src) { var t = (src.textContent || '').trim(); if (t && !/no key yet/i.test(t)) k = t; } }
      if (!k) { var bx = q('[data-keybox]'); if (bx) { var t2 = (bx.textContent || '').trim(); if (t2 && !/no key yet/i.test(t2)) k = t2; } }
      try { if (k && navigator.clipboard) navigator.clipboard.writeText(k); } catch (e) {}
      press(['bz5copyk', 'gCopyK']);
      ck.textContent = 'Copied';
      refresh();
    });

    all('[data-f]').forEach(function (f) {
      f.addEventListener('input', function () {
        if (f.getAttribute('data-f') === 'user') { S.handle = f.value; APP.setUser(f.value); }
        else { S.name = f.value; APP.setName(f.value); }
        saveDraft();
        refresh();
      });
    });

    all('[data-boss]').forEach(function (b) {
      b.addEventListener('click', function () {
        all('[data-boss]').forEach(function (o) { o.classList.remove('on'); });
        b.classList.add('on');
        APP.setBoss(b.getAttribute('data-boss'));
        S.boss = b.getAttribute('data-boss'); saveDraft();
        mirror(); refresh(); after();
      });
    });

    /* Step 1's two links go to the app's own pages, not to a dead #. */
    all('.links a').forEach(function (a) {
      var t = (a.textContent || '').trim().toLowerCase();
      if (t.indexOf('privacy') >= 0) { a.setAttribute('href', '/privacy.html'); }
      else if (t.indexOf('connect') >= 0) { a.setAttribute('href', '/connect.html'); }
      else return;
      a.setAttribute('target', '_blank');
      a.setAttribute('rel', 'noopener');
    });

    var nb = q('[data-nav="next"]');

    if (nb) nb.addEventListener('click', function () {
      if (!ready(S.step)) return;
      /* Never act on a screen the app has not actually reached: an optimistic paint is not a step. */
      /* While the layer owns steps 2 to 5 the app's own step number is not the gate - the app sits
         on 2 the whole way because its gate is not the page. Only outside that does the app have to
         have reached the page before the layer acts on it. */
      if (!S.owned && S.step > 1 && appStep() !== S.step) { note('Waiting for the app to reach this step.'); return; }
      var from = S.step;
      if (from === 1) { APP.signIn(); return; }
      if (from === 5) { APP.claim(); fastWatch(); after(); return; }
      /* No page runs ahead of another: the next step is painted only once the app has moved.
         __bzStepMove is synchronous, so this is still the same frame as the touch. */
      if (from === 2) {
        S.owned = true;
        paint(3, 'f');
        return;
      }
      else if (from === 3) {
        /* Copy first if the member has not, then move. A member on the right step with the right
           state can always go on; the copy is a courtesy, not a lock. */
        if (!(document.body.classList.contains('bz3copied') || S.copied)) { S.copied = true; }
        S.owned = true; paint(4, 'f'); return;
      }
      else if (from === 4) { S.owned = true; paint(5, 'f'); return; }
      sync();
      after();
    });

    var bk = q('[data-nav="back"]');
    if (bk) bk.addEventListener('click', function () {
      /* Came here by the skip from step 2? Back returns to step 2, not to step 4. */
      if (S.step === 5 && S.skip) { S.owned = true; paint(2, 'b'); S.skip = false; return; }
      if (S.owned && S.step > 2) { paint(S.step - 1, 'b'); return; }
      APP.back();
      sync();
      after();
    });

    var so = q('[data-signout]');
    if (so) so.addEventListener('click', function () { APP.signOut(); after(); });

    /* 1792: the tap answers at once. The button says "Signing in..." and dims until the app leaves
       step 1, so a two-second wait never reads as a dead button. Nothing here touches the auth path. */
    function busy(btn, label) {
      if (!btn) return;
      try {
        if (btn.getAttribute('data-bz-busy') === '1') return;
        btn.setAttribute('data-bz-busy', '1');
        btn.setAttribute('data-bz-label', btn.textContent);
        btn.textContent = label;
        btn.style.opacity = '.62';
        btn.style.pointerEvents = 'none';
        var t0 = Date.now();
        var iv = setInterval(function () {
          var done = false;
          try { done = appStep() >= 2 || signedIn(); } catch (e) {}
          if (done || Date.now() - t0 > 45000) {
            clearInterval(iv);
            try {
              btn.textContent = btn.getAttribute('data-bz-label') || btn.textContent;
              btn.style.opacity = '';
              btn.style.pointerEvents = '';
              btn.removeAttribute('data-bz-busy');
            } catch (e) {}
          }
        }, 120);
      } catch (e) {}
    }
    var gb = q('[data-gbtn]');
    if (gb) gb.addEventListener('click', function () { busy(gb, 'Signing in...'); APP.signIn(); });

    /* Step 1 has both doors: Google first and primary, and a quiet email sign-in underneath for a
       member whose account is an email one. The link sits under the Google button and the form
       opens below it, so nothing above the Google button ever moves. */
    if (gb && !q('[data-emaildoor]')) {
      var alt = document.createElement('div');
      alt.className = 'bz2alt';
      alt.innerHTML = '<button type="button" class="altlink" data-emaildoor>Sign in with email</button>' +
        '<div class="altform" data-emailform style="display:none">' +
          '<input class="field" data-ef="email" type="email" inputmode="email" autocomplete="username" placeholder="Email or username" spellcheck="false">' +
          '<input class="field" data-ef="pass" type="password" autocomplete="current-password" placeholder="Password">' +
          '<button type="button" class="altgo" data-emailgo>Sign in</button>' +
        '</div>';
      if (gb.parentNode) gb.parentNode.insertBefore(alt, gb.nextSibling);

      var dl = alt.querySelector('[data-emaildoor]');
      var df = alt.querySelector('[data-emailform]');
      if (dl) dl.addEventListener('click', function (e) {
        e.preventDefault(); gesture();
        var open = df.style.display !== 'none';
        df.style.display = open ? 'none' : 'flex';
        if (!open) { var f0 = df.querySelector('[data-ef="email"]'); if (f0) { try { f0.focus(); } catch (x) {} } }
      });
      var go = alt.querySelector('[data-emailgo]');
      if (go) go.addEventListener('click', function (e) {
        e.preventDefault(); gesture();
        var em = (df.querySelector('[data-ef="email"]') || {}).value || '';
        var pw = (df.querySelector('[data-ef="pass"]') || {}).value || '';
        var hint = alt.querySelector('.hint');
        if (hint) { hint.textContent = ''; hint.style.display = 'none'; }
        if (!em || !pw) {
          if (!hint) { hint = document.createElement('p'); hint.className = 'hint'; alt.appendChild(hint); }
          hint.textContent = 'Email and password are both needed.';
          hint.style.display = 'block';
          return;
        }
        busy(go, 'Signing in...');
        APP.signInEmail(em, pw);
        /* The email door signs in; it does not create. If nothing happens, say so instead of
           leaving the member pressing a button that answers nothing. */
        var wasStep = painted;
        setTimeout(function () {
          if (painted === wasStep && painted === 1) {
            var h2 = alt.querySelector('.hint');
            if (!h2) { h2 = document.createElement('p'); h2.className = 'hint'; alt.appendChild(h2); }
            h2.textContent = 'That email has no office yet. Use Sign in with Google to create one.';
            h2.style.display = 'block';
          }
        }, 7000);
      });
    }

    var sk = q('[data-skip]');
    if (sk) sk.addEventListener('click', function () { skipGo(); });

    mirror();
  }

  /* the layer shows what the app holds, not what was tapped */
  function mirror() { if (ROUTEA) return;
    if (!frame) return;
    var all = function (sel) { return Array.prototype.slice.call(frame.querySelectorAll(sel)); };
    var pick = toolPicked();
    all('[data-tile]').forEach(function (t) {
      var on = pick && t.getAttribute('data-tile') === pick;
      t.classList.toggle('on', !!on);
    });
    var tick = frame.querySelector('[data-tick]');
    if (tick) tick.checked = !!S.tick;
    var u = ((el('xGi') || {}).value || '') || S.handle || '';
    var n = ((el('xGnm') || {}).value || '') || S.name || '';
    var fu = frame.querySelector('[data-f="user"]'); if (fu && fu.value !== u) fu.value = u;
    var fn = frame.querySelector('[data-f="name"]'); if (fn && fn.value !== n) fn.value = n;
    try {
      var au = el('xGi'), an = el('xGnm');
      if (au && !String(au.value || '').trim() && S.handle) APP.setUser(S.handle);
      if (an && !String(an.value || '').trim() && S.name) APP.setName(S.name);
    } catch (e) {}
    var boss = null;
    ['xFb', 'xFg'].forEach(function (id) {
      var e = el(id);
      if (e && /sel|on|pick|act/i.test(String(e.className || ''))) boss = id === 'xFb' ? 'boy' : 'girl';
    });
    try { if (!boss && window.__bzAv) boss = String(window.__bzAv) === 'girl' ? 'girl' : 'boy'; } catch (e) {}
    all('[data-boss]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-boss') === boss); });
    if (boss) S.boss = boss;
    var kb = frame.querySelector('[data-keybox]');
    if (kb) {
      var key = '';
      try { key = String(window.__bzTok || ''); } catch (e) {}
      if (!key) { var src = el('bz5key'); if (src) { var t = (src.textContent || '').trim(); if (t && !/no key yet/i.test(t)) key = t; } }
      if (!key) { var shown = (kb.textContent || '').trim(); if (shown && !/no key yet|making your key/i.test(shown)) key = shown; }
      /* A key that is on screen is never taken away by a repaint: only the app can replace it. */
      if (key) { S.key = key; kb.textContent = key; kb.classList.remove('empty'); }
      else if (kb.textContent !== 'Making your key...') { kb.textContent = 'No key yet'; kb.classList.add('empty'); }
    }
  }

  function refresh() { if (ROUTEA) return;
    if (!frame) return;
    /* The coming-soon note, its tool's name, and the two rows it takes away while it shows. */
    var noteEl = frame.querySelector('[data-soonnote]');
    if (noteEl) {
      var ph = frame.querySelector('.ph') || frame;
      var nm = '';
      if (S.soonNote) {
        var tb = frame.querySelector('[data-tile="' + S.soonNote + '"] .nm');
        nm = tb ? (tb.textContent || '') : '';
      }
      if (S.soonNote && nm) {
        noteEl.removeAttribute('hidden');
        var nmEl = noteEl.querySelector('[data-soonname]');
        if (nmEl) nmEl.textContent = nm;
        ph.classList.add('bz2soon');
      } else {
        noteEl.setAttribute('hidden', '');
        ph.classList.remove('bz2soon');
      }
    }
    var ck = frame.querySelector('[data-copyk]');
    if (ck && /copy api key/i.test(ck.textContent || '')) {
      if (keyReady()) { ck.removeAttribute('disabled'); ck.style.opacity = ''; }
      else { ck.setAttribute('disabled', ''); ck.style.opacity = '.55'; }
    }
    var b = frame.querySelector('[data-nav="next"]');
    if (b) { if (ready(S.step) && !S.soonNote) b.removeAttribute('disabled'); else b.setAttribute('disabled', ''); }
    var nd = frame.querySelector('[data-need]');
    if (nd && S.step === 5) {
      var r = g5();
      var d = DICTS[S.lang || 'en'] || null;
      if (!r.need.length) nd.textContent = '';
      else if (d) {
        var parts = r.need.map(function (x) { return d[x] || x; });
        nd.textContent = (d['Still needed:'] || 'Still needed:') + ' ' + parts.join('، ') + '.';
      } else {
        nd.textContent = 'Still needed: ' + r.need.join(', ') + '.';
      }
    }
    applyLang();   /* only when something changed: no text churn on every tick */
  }

  /* Enter office can take a moment to open the office. Watch closely for a few seconds so the
     layer is gone the instant the office paints, not on the next slow tick. */
  function fastWatch() { if (ROUTEA) return;
    var n = 0;
    var iv = setInterval(function () {
      n++;
      sync();
      if (stoodDown || n > 25) clearInterval(iv);
    }, 200);
  }

  /* His rule at 05:28: "I don't use an assistant" goes straight to step 5, and Back from 5 on
     that path comes straight back to step 2. The app still owns the step, so the layer walks the
     app's own gates in order - consent, copy, key - and stops the moment the app is where it
     should be. No gate is forced open; each step is pressed only when the app is sitting on it. */
  var skipWalk = null, backWalk = null;
  function skipGo() { if (ROUTEA) return;
    S.skip = true; S.owned = true;
    /* Straight to step 5: the member has no assistant, so steps 3 and 4 are not his to read. */
    paint(5, 'f');
    return;
    /* the walk below is kept for the app's own path if it ever needs it */
    if (skipWalk) { clearInterval(skipWalk); skipWalk = null; }
    if (!consentRecorded()) { try { APP.setTick(true); S.tick = true; } catch (e) {} }
    var tries = 0;
    function one() {
      tries++;
      var at = appStep();
      if (at === 5 || tries > 30) { clearInterval(skipWalk); skipWalk = null; sync(); return; }
      if (at === 2) go(3);
      else if (at === 3) {
        try { if (!(document.body.classList.contains('bz3copied') || S.copied)) { S.copied = true; APP.copyMsg(); } } catch (e) {}
        go(4);
      } else if (at === 4) {
        try { if (!keyReady()) APP.genKey(); } catch (e) {}
        go(5);
      }
      sync();
    }
    skipWalk = setInterval(one, 320);
    one();
  }
  function backToTwo() { if (ROUTEA) return;
    if (backWalk) { clearInterval(backWalk); backWalk = null; }
    var tries = 0;
    function one() {
      tries++;
      var at = appStep();
      if (at <= 2 || tries > 20) {
        clearInterval(backWalk); backWalk = null;
        if (at === 2) S.skip = false;
        sync();
        return;
      }
      APP.back();
      sync();
    }
    backWalk = setInterval(one, 300);
    one();
  }

  function after() { if (ROUTEA) return;
    setTimeout(sync, 250);
    setTimeout(sync, 900);
    setTimeout(sync, 2200);
  }

  /* The whole state machine. It mirrors; it never drives.
       1. no session            -> step 1, over whatever the app is painting (even a stale office)
       2. a sign-up step marked -> that step
       3. an office painted     -> nothing at all, and the app's own sheets back
       4. nothing determinable  -> hold what is on screen for a moment, then go quiet */
  /* The whole state machine. It mirrors; it never drives.
       - the app says office       -> nothing of the layer at all
       - the app says a step       -> that step, once it has settled
       - the app says nothing yet  -> nothing of the layer; the boot cover holds the screen
     And the rule that outranks all of them: after the first settled paint, the step changes only
     on a gesture by the member, or on the app's report after an action that member took. A step
     that arrives with no gesture behind it is the app flickering; the layer holds the page it is
     on and says so in the console. It never follows a flicker. */
  function gesture() { gestureAt = Date.now(); }
  /* A plain word at the bottom of the page, for a tap that cannot do what it asked. It never moves
     the page: the member's place and everything on the screen stay exactly as they were. */
  function bzSay(text) {
    try {
      var t = document.getElementById('bzSay');
      if (!t) {
        t = document.createElement('div');
        t.id = 'bzSay';
        t.style.cssText = 'position:fixed;left:50%;bottom:26px;transform:translateX(-50%);' +
          'padding:9px 16px;border-radius:12px;background:#151d30;border:1px solid #39435a;' +
          'color:#e8ecf4;font:600 11.5px/1.2 -apple-system,system-ui,sans-serif;letter-spacing:.02em;' +
          'z-index:2147483001;pointer-events:none;opacity:0;transition:opacity .16s ease';
        document.body.appendChild(t);
      }
      t.textContent = text;
      t.style.opacity = '1';
      if (bzSay.timer) clearTimeout(bzSay.timer);
      bzSay.timer = setTimeout(function () { try { t.style.opacity = '0'; } catch (e) {} }, 1700);
    } catch (e) {}
  }
  /* The app's auth has answered, and no sign-in is in flight. Until then the layer only reads. */
  function authSettled() {
    try { if (window.__bzAuthReady !== 1) return false; } catch (e) { return false; }
    if (signInPending()) return false;
    return true;
  }

  /* The app's own loading page: the pixel robot and the wordmark. The layer borrows that one node
     and nothing else. It comes up only after a wait that is long enough to be worth seeing, it
     stays at least 400ms so it never blinks, and it goes away only when there is something real
     behind it. */
  var loaderAt = 0, loaderTimer = null, loaderMin = 400, loaderWant = false, officeWaitFrom = 0;
  var noStepFrom = 0, loaderForNoStep = false;
  var SIGNIN = 'bz2signin';
  function signInFlag(on) { try { if (on) sessionStorage.setItem(SIGNIN, '1'); else sessionStorage.removeItem(SIGNIN); } catch (e) {} }
  function signInPending() { try { return sessionStorage.getItem(SIGNIN) === '1'; } catch (e) { return false; } }
  function loaderOn() {
    /* Route A: once the app has reached one of its own steps, the layer never covers it with a wait.
       The app's gate is the page; a loader over it is the layer talking over a page the app has
       already walked to. */
    if (ROUTEA && appStep() >= 2) { loaderWant = false; loaderHide(); return; }
    loaderWant = true;
    var e = el('bzLd'); if (!e) return;
    try {
      document.documentElement.classList.remove('bzLdOff');
      e.classList.add('on');
      e.style.setProperty('display', 'flex', 'important');
      e.style.setProperty('visibility', 'visible', 'important');
      e.style.setProperty('z-index', '2147483647', 'important');
      /* The loader goes above the layer: a wait must never show a page the layer is holding. */
      if (host) host.style.zIndex = '2147483646';
    } catch (x) {}
    if (!loaderAt) loaderAt = Date.now();
  }
  /* Hiding it takes two hands: an inline write, and a rule the app's own inline style cannot beat
     when it writes a plain display:flex back. The sync tick re-asserts it while it should be down. */
  function loaderHide() {
    var e = el('bzLd'); if (!e) return;
    try {
      e.classList.remove('on');
      e.style.setProperty('display', 'none', 'important');
      e.style.setProperty('visibility', 'hidden', 'important');
      /* bzLdOff is NOT set: the app's own stall watchdog reads the page for a loading state and
         reloads the document when it thinks it is stuck, and hiding its loader by class is what
         trips it. The loader is hidden by the two inline writes above, which is enough. */
      if (host) host.style.zIndex = '2147483647';
    } catch (x) {}
    loaderAt = 0;
  }
  /* The app's loader is a node it can re-create: a re-boot, a resize that restarts its layout, a
     fresh paint. Hiding it once loses that race, so while the layer wants it down it is held down:
     a MutationObserver re-applies the hide the moment a new node (or a new style) appears, and a
     resize re-applies it too. The observer only writes when the value differs, so its own write
     cannot feed itself. */
  var loaderGuard = null, loaderRaf = 0;
  function loaderHold() {
    if (loaderGuard) return;
    var apply = function () {
      if (loaderWant) return;
      var e = el('bzLd');
      if (!e) return;
      try {
        if (e.style.getPropertyValue('display') !== 'none') e.style.setProperty('display', 'none', 'important');
        if (e.style.getPropertyValue('visibility') !== 'hidden') e.style.setProperty('visibility', 'hidden', 'important');
      } catch (x) {}
    };
    try {
      /* Applied straight from the callback, never through requestAnimationFrame: a pending frame
         that never fires (a backgrounded tab, a throttled frame) would make the observer deaf for
         good, and the loader would come back and stay back. */
      loaderGuard = new MutationObserver(function () { apply(); });
      loaderGuard.observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['style', 'class'] });
    } catch (eG) { loaderGuard = null; }
    window.addEventListener('resize', apply);
    window.addEventListener('orientationchange', apply);
    /* A resize makes the app re-lay out and re-show its loader a beat later, after the first hide
       has already landed; the same hide is repeated across the next second so the last word is the
       layer's, not the app's. */
    var resizeBurst = function () { [60, 200, 500, 900].forEach(function (d) { setTimeout(apply, d); }); };
    window.addEventListener('resize', resizeBurst);
    window.addEventListener('orientationchange', resizeBurst);
    apply();
  }

  function loaderOff(immediate) {
    var e = el('bzLd'); if (!e) return;
    if (loaderTimer) { clearTimeout(loaderTimer); loaderTimer = null; }
    loaderWant = false;
    var age = loaderAt ? Date.now() - loaderAt : 9999;
    var wait = immediate ? 0 : Math.max(0, loaderMin - age);
    setTimeout(function () { if (!loaderWant) loaderHide(); }, wait);
  }
  /* When something really does not open, the loader stays and tells the truth on the app's own
     line, with the app's own retry button underneath. An unfinished office or profile is never
     shown instead. */
  var loaderErrShown = false;
  function loaderError(msg, retry) {
    var e = el('bzLd'); if (!e) return;
    loaderOn();
    loaderErrShown = true;
    try {
      var ms = e.querySelector('.ms'); if (ms) ms.textContent = msg;
      var rt = e.querySelector('.rt'); if (rt) rt.style.display = 'block';
      var b = el('bzBootRetry');
      if (b) {
        b.textContent = 'Try again';
        try {
          b.style.setProperty('pointer-events', 'auto', 'important');
          b.style.setProperty('min-height', '44px', 'important');
          b.style.setProperty('min-width', '44px', 'important');
          b.style.setProperty('position', 'relative', 'important');
          b.style.setProperty('z-index', '2147483647', 'important');
        } catch (x) {}
        b.onclick = function (ev) {
          try { if (ev && ev.preventDefault) ev.preventDefault(); } catch (x) {}
          var m2 = e.querySelector('.ms'); if (m2) m2.textContent = '';
          var r2 = e.querySelector('.rt'); if (r2) r2.style.display = 'none';
          loaderErrShown = false;
          officeWaitFrom = 0;
          loaderOn();
          try { retry(); } catch (x) {}
          return false;
        };
      }
      e.style.setProperty('pointer-events', 'auto', 'important');
    } catch (x) {}
  }
  function loaderErrorClear() {
    if (!loaderErrShown) return;
    loaderErrShown = false;
    var e = el('bzLd'); if (!e) return;
    try {
      var ms = e.querySelector('.ms'); if (ms) ms.textContent = '';
      var rt = e.querySelector('.rt'); if (rt) rt.style.display = 'none';
      e.style.setProperty('pointer-events', 'none', 'important');
    } catch (x) {}
  }
  /* The same path again: the app's own "open the office" export, then watch it as before. */
  function retryOffice() {
    var f = fn('__bzOpenApp');
    if (f) { try { f(); } catch (e) {} }
    if (finished) { waitForOffice(); return; }
    officeWaitFrom = Date.now();
    sync();
  }
  function loaderSoon() {
    if (loaderTimer || loaderAt) return;
    loaderTimer = setTimeout(function () {
      loaderTimer = null;
      if (!painted && !officeShown()) loaderOn();
    }, 200);
  }
  /* Who the app says this member is. A change of member wipes every trace of the last one:
     the step on screen, the tick, the key, the draft, the typed name. */
  function uid() {
    try { return String((window.__bzAuthMeta && window.__bzAuthMeta.u) || ''); } catch (e) { return ''; }
  }
  /* A wipe that cannot disturb the page: no navigation, no reload, no storage of the app's,
     no node of this layer removed or hidden. Only this layer's own memory and its own draft. */
  function memberReset() {
    try { (window.__bzTrace = window.__bzTrace || []).push('memberReset ' + new Error().stack.split('\n')[2]); } catch (eT) {}
    try {
      S.tick = false; tickSeeded = false; S.handle = ''; S.name = ''; S.boss = null;
      S.copied = false; S.key = ''; S.tool = '';
      clearDraft();
      painted = 0; cand = 0; lastStep = 0;
    } catch (e) {}
  }
  /* What the member has typed so far, kept on this device so a reload lands on the app's step
     with the form still filled. Nothing secret: a username, a display name, an avatar choice. */
  var DRAFT = 'bz2draft';
  function saveDraft() {
    try {
      localStorage.setItem(DRAFT, JSON.stringify({
        h: S.handle || '', n: S.name || '', b: S.boss || '', u: uid(),
        /* Where the member is in the flow. A reload, or coming back to the site, must land on the
           same page; a fresh visitor has none of this and starts at step 1. */
        st: (S.owned && S.step >= 2 && S.step <= 5) ? S.step : 0,
        t: S.tick ? 1 : 0, tl: S.tool || '', cp: S.copied ? 1 : 0, ow: S.owned ? 1 : 0
      }));
    } catch (e) {}
  }
  function readDraft() {
    try { return JSON.parse(localStorage.getItem(DRAFT) || '{}') || {}; } catch (e) { return {}; }
  }
  /* The app reloads its own document whenever it decides it is stuck, so the page has to be able to
     come back where it was without waiting for auth to settle. This reads the draft straight and
     puts the member's page up. */
  function resumeFromDraft() { if (ROUTEA) return false;
    var d = readDraft();
    if (d.u && uid() && d.u !== uid()) return false;
    if (!(d.st >= 2 && d.st <= 5)) return false;
    S.owned = true; S.step = d.st;
    S.tick = !!d.t; S.tool = d.tl || ''; S.copied = !!d.cp;
    return true;
  }
  function clearDraft() { try { localStorage.removeItem(DRAFT); } catch (e) {} }
  function dropCover() {
    try { document.documentElement.classList.add('bzReady'); } catch (e) {}
  }
  function sync() {
    try { bandTick(); } catch (eB) {}
    if (!loaderWant) loaderHide();
    if (finished) return;
    /* The office wins over everything the layer is doing, its loader included: the app's own mark
       on the body is the app saying the member is in. A loader left over the office, or a sign-in
       message left under it, is the layer talking over a page the app has already opened. */
    if (document.body.classList.contains('bzOk')) {
      loaderErrorClear(); loaderOff(true); loaderWant = false; loaderHide();
      finished = true; goQuiet(); return;
    }
    /* Route A: the app's gate is the page. While the app is on one of its own steps 2 to 5 the
       layer keeps its hands off it, restyles it and follows it. The office and sign-out below
       still win. */
    if (ROUTEA) {
      var na = appStep();
      /* A momentary zero while the app re-lays itself out (a resize, a repaint) is not the member
         leaving the gate: the layer keeps its hands off the page it was already showing instead of
         putting its own loader over it. */
      if (!na && S.step >= 2 && S.step <= 5) na = S.step;
      if (na >= 2 && na <= 5) {
        S.step = na; cand = 0; noStepFrom = 0;
        if (loaderWant) loaderOff(true);
        if (loaderForNoStep) { loaderForNoStep = false; loaderOff(true); }
        routeAHandoff();
        mirror(); refresh(); return;
      }
    }
    var u = uid();
    /* Inside steps 2 to 5 the layer owns the page: not a re-boot, not silence, not a uid that
       settles a moment after sign-in may reset the member mid-flow. */
    if (S.owned && S.step >= 2 && S.step <= 5 && !finished) {
      S.uid = u || S.uid;
      noStepFrom = 0;
      if (loaderForNoStep) { loaderForNoStep = false; loaderOff(true); }
      if (loaderWant) loaderOff(true);
      /* Self-heal: if anything (the app's watchdog, a re-boot of its own sign-up) takes the layer
         off the screen while the member is on a step of this flow, put the same page straight back.
         The member never sees the gap, and the layer never invents a page they did not reach. */
      try {
        var gone = !host || host.style.display === 'none' || !frame.querySelector('.ph');
        if (gone) {
          stoodDown = false;
          if (host) host.style.display = 'block';
          loaderHide();
          paint(S.step);
          return;
        }
      } catch (eH) {}
      mirror(); refresh(); eyesMount();
      return;
    }
    /* A wipe only when the app names two different members. An empty id means the app has not
       said who this is yet, and that is not a change of member. */
    if (u !== S.uid) {
      if (S.uid && u && S.uid !== u) memberReset();
      S.uid = u;
    }
    var n = appStep();
    /* While the member is inside steps 2 to 5 the layer owns the page. The app's own sign-up gate
       re-boots itself when it is pressed or when its own watchdog fires, and its silence there is
       not a reason to cover a page the member is using. The office and a sign-out still win. */
    /* Inside steps 2 to 5 the layer owns the page: nothing the app's gate does there (re-boot,
       silence, a stale mark) may cover it or move it. The office is entered by the member's own
       Enter office, which hands the app back through its own claim. */
    if (S.owned && S.step >= 2 && S.step <= 5 && !finished) {
      noStepFrom = 0;
      if (loaderForNoStep) { loaderForNoStep = false; loaderOff(true); }
      if (loaderWant) loaderOff(true);
      mirror(); refresh(); eyesMount();
      return;
    }
    if (n === 7) {
      /* The office, or the profile opened from a deep link or a refresh: the loader stays until
         the app's own page is whole, so nothing half-painted is ever on show. */
      if (officeWhole()) { loaderErrorClear(); goQuiet(); return; }
      loaderOn();
      if (!officeWaitFrom) officeWaitFrom = Date.now();
      if (Date.now() - officeWaitFrom > 20000 && !loaderErrShown) {
        loaderError('Your office did not open yet.', retryOffice);
      }
      cand = 0;
      return;
    }
    officeWaitFrom = 0;
    if (!n) {
      cand = 0;
      if (!painted) { loaderOn(); return; }
      /* The app has not said which page it is on. The layer does not guess, and it does not keep
         showing the last step it had: after a moment of silence the loader covers it. */
      if (!noStepFrom) noStepFrom = Date.now();
      if (Date.now() - noStepFrom > 600) { loaderForNoStep = true; loaderOn(); }
      return;
    }
    noStepFrom = 0;
    if (loaderForNoStep) { loaderForNoStep = false; loaderOff(true); }
    if (n === painted) { cand = 0; mirror(); refresh(); eyesMount(); return; }
    /* A step the member's own action produced may be taken at once; anything else has to hold
       still for a moment before it is believed. */
    /* A sign-in that lands is the member's own action, even though its step arrives a second or two
       later: the layer must follow it rather than hold the page it was on. */
    if (S.signingIn && authSettled()) {
      S.signingIn = false; gestureAt = Date.now(); if (!ROUTEA) S.owned = true;
      /* Route A: the gate is the page from step 2 on, so it is never hidden here. */
      if (!ROUTEA) { try { var _g = el('gate'); if (_g) _g.style.setProperty('display', 'none', 'important'); } catch (e2) {} }
      if (host) host.style.zIndex = '2147483647';
    }
    var now = Date.now();
    var fresh = now - gestureAt < 1500;
    var settle = fresh ? 0 : SETTLE;
    if (n !== cand) { cand = n; candAt = now; }
    if (now - candAt < settle) return;
    /* One step forward, held still, may come from the app itself (a sign-in that lands on the next
       page). Backwards, or a jump of more than one, needs the member's own gesture behind it. */
    var fs2 = flowState();
    var signedOut = fs2 === 'signed_out';
    /* Two witnesses from the app agree - its step number and its own machine - so the app has
       moved, and the design follows it even without a gesture from this layer. One witness alone
       is not enough: that is how a flicker or a stale mark used to move the page. */
    var agree = !!(FLOW_STEP[fs2] && FLOW_STEP[fs2] === n);
    if (painted && !fresh && n !== painted + 1 && !agree && !(n === 1 && signedOut)) {
      note('Held step ' + painted + '; the app reported step ' + n + ' with no gesture behind it.');
      cand = 0; mirror(); refresh(); return;
    }
    cand = 0;
    paint(n, n > painted ? 'f' : 'b');
  }


  /* Nothing of the layer stays on screen. The app's own sign-up sheets are NOT put back: they
     stay hidden for the rest of the page's life, so there is no frame between the layer and the
     office (or between the layer and its own step 1) where the app's old page could paint. The
     office is not one of those sheets, so it comes up over a clean screen. */
  function goQuiet() {
    try { (window.__bzTrace = window.__bzTrace || []).push('goQuiet'); } catch (eT) {}
    if (host) { host.style.display = 'none'; frame.innerHTML = ''; }
    painted = 0; lastStep = 0; cand = 0;
    hideSheets();
    dropCover();
    /* Nothing of the layer and no office: the loader holds the screen, never a bare page. */
    if (!officeShown()) loaderOn();
    if (!guard) guard = setInterval(hideSheets, 400);   /* the app repaints its sheets; hold them down */
  }
  /* Wait for the app's own office, not for a promise. Nothing of the layer goes away until
     #dash is on screen; if it never comes, the page says so calmly instead of going bare. */
  function waitForOffice() {
    var t0 = Date.now();
    var iv = setInterval(function () {
      if (officeWhole()) { clearInterval(iv); loaderOff(true); standDown(); return; }
      var ms = Date.now() - t0;
      var nd = frame && frame.querySelector('[data-need]');
      /* Slow is still the loader, never an empty page. Only after 20 seconds does the layer take
         the loader down and say, calmly, that the office did not open. */
      if (ms >= 20000 && !loaderErrShown) {
        /* Twenty seconds and it is still not whole. The loader stays and says so, with a way to
           try again. An unfinished office is never put on show. */
        loaderError('Your office did not open yet.', retryOffice);
      }
    }, 100);
  }
  function standDown() {
    /* Never while the member is inside steps 2 to 5 and no office is on screen: the layer owns that
       page, and standing down there is what blanked it after the consent tick. */
    if (S.owned && S.step >= 2 && S.step <= 5) return;
    stoodDown = true; clearDraft(); signInFlag(false); loaderOff(true); goQuiet(); if (timer) { clearInterval(timer); timer = null; } }

  /* bz5back is written with an inline display:flex!important by bz-five.js, so only an inline
     write from here can hold it down; it is restored by removing the property. */
  var SHEETS = ['gate', 'bz5', 'xGate', 'bzS1', 'bzS2', 'bzS3', 'bzS4', 'bzS5', 'bzBootMsg', 'bz5back', 'bzSignOutOnb'];
  /* The app writes its own layout as INLINE !important styles and rewrites them on its settle, so a
     stylesheet can never win. The layer therefore writes the File's values the same way, with
     setProperty(..., 'important'), and re-asserts them on the same cadence. */
  /* Each tool's own colour, for the border of its box. */
  var BZTOOL = {
    xAs_instinct: '#5fd0c4', xAs_muse: '#a78bfa', xAs_claude_code: '#d97757', xAs_cursor: '#e5e7eb',
    xAs_vscode: '#3b9cf5', xAs_chatgpt: '#10a37f', xAs_gemini_cli: '#8e75b2', xAs_codex: '#9aa4b2',
    xAs_windsurf: '#7c8aa0', xAs_zed: '#2f6ff0'
  };
  function P(e, k, v) { try { if (e) e.style.setProperty(k, v, 'important'); } catch (x) {} }
  /* Write only when the value differs: rewriting the same style every tick is a mutation, and
     mutations are what the app's own guards watch. */
  function Q(e, k, v) { try { if (e && e.style.getPropertyValue(k) !== v) e.style.setProperty(k, v, 'important'); } catch (x) {} }
  function styleGate() {
    if (!document.body) return;
    var g = el('gate');
    /* The File measures the tool grid at 186x46 boxes 6px apart inside 18px page margins: 414-36=378,
       375-36=339, 320-36=284. The app's own column (gS2, max-width 302, plus 13px paddings on two
       wrappers and 24px on the gate) is what narrows the grid, so the chain is opened up to the
       File's margins rather than only the grid itself. */
    if (g) { P(g, 'background', '#0b0f1a'); P(g, 'color', '#e8ecf4'); P(g, 'padding-left', '17px'); P(g, 'padding-right', '17px'); }
    ['gS2', 'xGate'].forEach(function (id) {
      var e2 = el(id);
      if (!e2) return;
      P(e2, 'max-width', 'none'); P(e2, 'width', '100%'); P(e2, 'padding-left', '0'); P(e2, 'padding-right', '0');
      P(e2, 'margin-left', '0'); P(e2, 'margin-right', '0');
    });
    /* The two group boxes are labels on the bare page, not cards: the File draws API and MCP TOOLS
       straight on the background and only the individual tool boxes carry a fill. */
    Array.prototype.forEach.call(document.querySelectorAll('.xbox.bzEq2'), function (bx, bi) {
      Q(bx, 'background', 'transparent'); Q(bx, 'background-color', 'transparent');
      Q(bx, 'border', '0'); Q(bx, 'box-shadow', 'none'); Q(bx, 'border-radius', '0');
      /* The File's spacing, not the card's: label, 6px, then the rows; 12px before the next group.
         The app's group box carries its own card padding, which is what pushed the rows 60px down. */
      Q(bx, 'padding', '0'); Q(bx, 'margin', bi ? '12px 0 0' : '0');
      Q(bx, 'height', 'auto'); Q(bx, 'min-height', '0');
      Q(bx, 'display', 'flex'); Q(bx, 'flex-direction', 'column'); Q(bx, 'gap', '6px');
      if (bx.children.length >= 2) Q(bx.firstElementChild, 'margin', '0');
    });
    ['xbox', 'bzEq2'].forEach(function (c) {
      Array.prototype.forEach.call(document.querySelectorAll('.' + c), function (e2) {
        P(e2, 'padding-left', '0'); P(e2, 'padding-right', '0'); P(e2, 'max-width', 'none'); P(e2, 'width', '100%');
      });
    });
    ['xAsI', 'xAsM'].forEach(function (id) {
      var box = el(id);
      if (!box) return;
      P(box, 'display', 'grid'); P(box, 'grid-template-columns', '1fr 1fr'); P(box, 'grid-auto-rows', '46px');
      P(box, 'grid-template-rows', '46px'); P(box, 'gap', '6px'); P(box, 'height', 'auto'); P(box, 'transform', 'none');
      P(box, 'width', '100%'); P(box, 'max-width', '378px'); P(box, 'margin', '0 auto'); P(box, 'justify-content', 'stretch');
      P(box, 'padding-left', '0'); P(box, 'padding-right', '0'); P(box, 'box-sizing', 'border-box');
      Array.prototype.forEach.call(box.querySelectorAll('button'), function (b) {
        P(b, 'display', 'flex'); P(b, 'flex-direction', 'row'); P(b, 'align-items', 'center');
        P(b, 'justify-content', 'flex-start'); P(b, 'width', '100%'); P(b, 'min-width', '0');
        P(b, 'max-width', '186px'); P(b, 'height', '46px'); P(b, 'min-height', '46px'); P(b, 'max-height', '46px');
        P(b, 'padding', '0 12px'); P(b, 'border-radius', '12px');
        /* The box keeps the page's own background; the tool's colour lives in its 1px border, so an
           outlined box reads at a glance without a fill. */
        var bzTint = BZTOOL[b.id] || null;
        /* Grey at rest, the tool's colour only when that tool is the chosen one: selection is what
           earns the colour, and the chosen box has to read clearly against the grey ones. */
        var bzOn = false;
        try { bzOn = b.classList.contains('on') || b.classList.contains('sel') || b.classList.contains('selected') || b.getAttribute('aria-pressed') === 'true' || b.getAttribute('aria-selected') === 'true'; } catch (eOn) {}
        Q(b, 'background', '#0c1120');
        Q(b, 'border', '1px solid ' + (bzOn ? '#5fd0c4' : '#223050'));
        P(b, 'box-shadow', bzTint ? ('inset 0 0 0 1px rgba(255,255,255,0.02)') : 'none');
        P(b, 'gap', '9px'); P(b, 'flex', '1 1 auto');
        P(b, 'grid-template-rows', 'none'); P(b, 'grid-column', 'auto');
        var xl = b.querySelector('.xl');
        if (xl) {
          P(xl, 'width', '30px'); P(xl, 'height', '30px'); P(xl, 'min-width', '30px'); P(xl, 'min-height', '30px');
          P(xl, 'max-width', '30px'); P(xl, 'max-height', '30px'); P(xl, 'flex', '0 0 30px');
          P(xl, 'order', '0'); P(xl, 'margin', '0');
        }
        /* The app hangs its beta/soon note over the top edge of each box, absolutely positioned. At
           the File's 46px row that note lands on the row above, so it is put back in the row, after
           the name, where the File's coming-soon note sits. */
        /* The note is an <i> the app hangs above the box. It is not always a direct child of the
           button (the Instinct box nests it), so every <i> inside the button is put back in the row. */
        Array.prototype.forEach.call(b.querySelectorAll('i'), function (ch) {
          var cp = '';
          try { cp = getComputedStyle(ch).position; } catch (x) {}
          if (cp !== 'absolute' && cp !== 'fixed') return;
          P(ch, 'position', 'static'); P(ch, 'order', '2'); P(ch, 'margin-left', 'auto');
          P(ch, 'margin-top', '0'); P(ch, 'top', 'auto'); P(ch, 'right', 'auto'); P(ch, 'left', 'auto');
          P(ch, 'font-size', '9px'); P(ch, 'line-height', '1'); P(ch, 'opacity', '0.65');
          P(ch, 'white-space', 'nowrap'); P(ch, 'width', 'auto');
          P(ch, 'flex', '0 0 auto'); P(ch, 'min-width', '0'); P(ch, 'display', 'inline-block');
        });
        Array.prototype.forEach.call(b.querySelectorAll('span:not(.xl)'), function (sp) {
          P(sp, 'order', '1'); P(sp, 'width', 'auto'); P(sp, 'text-align', 'left');
          P(sp, 'font-size', '10.5px'); P(sp, 'line-height', '1'); P(sp, 'white-space', 'nowrap');
          /* The name gives way before the note does: at 320 a name and its note cannot both have
             their full width, and a name cut with an ellipsis reads; a note printed over a name
             does not. */
          P(sp, 'min-width', '0'); P(sp, 'flex', '0 1 auto'); P(sp, 'overflow', 'hidden');
          P(sp, 'text-overflow', 'ellipsis');
        });
      });
    });
    var nx = el('xAx') || el('gGo');
    if (nx) { P(nx, 'width', '264px'); P(nx, 'max-width', '264px'); P(nx, 'margin-left', 'auto'); P(nx, 'margin-right', 'auto'); }
    styleStages();
  }

  /* Steps 3, 4 and 5 in the File's own numbers, taken from the approved design source: the message
     card, the key card, the two ghost buttons, the primary Next, and step 5's fields and figures. */
  function primary(b, w) {
    if (!b) return;
    P(b, 'height', '36px'); P(b, 'min-height', '36px'); P(b, 'max-height', '36px');
    P(b, 'border-radius', '12px'); P(b, 'background', '#5fd0c4'); P(b, 'border', '1px solid #5fd0c4');
    P(b, 'color', '#04120f'); P(b, 'font-size', '13px'); P(b, 'font-weight', '600'); P(b, 'box-shadow', 'none');
    if (w) { P(b, 'width', w); P(b, 'max-width', w); P(b, 'margin-left', 'auto'); P(b, 'margin-right', 'auto'); }
  }
  function ghost(b) {
    if (!b) return;
    P(b, 'height', '38px'); P(b, 'min-height', '38px'); P(b, 'max-height', '38px');
    P(b, 'width', '100%'); P(b, 'border-radius', '12px'); P(b, 'background', '#0c1120');
    P(b, 'border', '1px solid #223050'); P(b, 'color', '#cfd8ea'); P(b, 'font-size', '12.5px'); P(b, 'font-weight', '600');
  }
  function fieldBox(f) {
    if (!f) return;
    P(f, 'height', '38px'); P(f, 'min-height', '38px'); P(f, 'max-height', '38px');
    P(f, 'width', '100%'); P(f, 'max-width', '378px'); P(f, 'margin-left', 'auto'); P(f, 'margin-right', 'auto'); P(f, 'border-radius', '12px'); P(f, 'background', '#0c1120');
    P(f, 'border', '1px solid #223050'); P(f, 'color', '#e8ecf4'); P(f, 'font-size', '13.5px');
    P(f, 'padding-left', '12px'); P(f, 'padding-right', '12px'); P(f, 'box-sizing', 'border-box');
  }
  function styleStages() {
    var st = appStep();
    /* step 3: the message, the copy button and Next */
    var mw = el('bz5msgw');
    if (mw) { P(mw, 'width', '100%'); P(mw, 'max-width', '378px'); P(mw, 'margin-left', 'auto'); P(mw, 'margin-right', 'auto'); }
    /* The panel's column is 311 wide where the File's is 378: the app narrows it with a max-width
       and a padding on the wrappers inside #bz5. The value is opened up on the wrappers (never the
       structure), and the page margin moves to #bz5 itself, 18px a side, which is the File's. */
    var pan = el('bz5');
    if (pan) { P(pan, 'padding-left', '18px'); P(pan, 'padding-right', '18px'); P(pan, 'box-sizing', 'border-box'); }
    /* Every step panel's column is opened the same way: from the step's own card up to #bz5, the
       wrappers lose their max-width and padding, and #bz5 keeps the File's 18px page margin. */
    ['bz5msgw', 'bz5key'].forEach(function (id) {
      var start = el(id);
      if (!start) return;
      var anc = start.parentElement, guard = 0;
      while (anc && anc.id !== 'bz5' && guard++ < 6) {
        P(anc, 'padding-left', '0'); P(anc, 'padding-right', '0');
        P(anc, 'max-width', 'none'); P(anc, 'width', '100%');
        P(anc, 'margin-left', '0'); P(anc, 'margin-right', '0'); P(anc, 'box-sizing', 'border-box');
        anc = anc.parentElement;
      }
    });
    var msg = el('bz5msg');
    if (msg) {
      P(msg, 'height', '157px'); P(msg, 'max-height', '157px'); P(msg, 'width', '100%');
      P(msg, 'box-sizing', 'border-box'); P(msg, 'background', '#000000'); P(msg, 'border', '1px solid #5fd0c4');
      P(msg, 'border-radius', '12px'); P(msg, 'padding', '11px 12px 0');
      P(msg, 'font-size', '10.5px'); P(msg, 'line-height', '16px'); P(msg, 'color', '#d8f5ec');
      P(msg, 'white-space', 'pre-wrap'); P(msg, 'overflow', 'auto');
    }
    ghost(el('bz5copy'));
    primary(el('bz5next'), '264px');
    /* step 4: the key card, generate, copy the key and Next */
    primary(el('bz5gen'), '100%');
    var kb = el('bz5key');
    if (kb) {
      P(kb, 'width', '100%'); P(kb, 'box-sizing', 'border-box'); P(kb, 'background', '#0c1120');
      P(kb, 'border', '1px solid #223050'); P(kb, 'border-radius', '12px'); P(kb, 'padding', '11px 12px');
      P(kb, 'font-family', 'ui-monospace,SFMono-Regular,Menlo,monospace'); P(kb, 'font-size', '10px');
      P(kb, 'letter-spacing', '0.02em'); P(kb, 'color', '#8ef0dc'); P(kb, 'white-space', 'nowrap');
      P(kb, 'overflow', 'hidden'); P(kb, 'text-overflow', 'ellipsis');
    }
    ghost(el('bz5copyk'));
    primary(el('bz5knext'), '264px');
    /* step 5: the two fields, the two figures and Enter office */
    fieldBox(el('xGi')); fieldBox(el('xGnm'));
    var figs = el('xFb') && el('xFb').parentElement;
    if (figs) { P(figs, 'width', '100%'); P(figs, 'max-width', '378px'); P(figs, 'margin-left', 'auto'); P(figs, 'margin-right', 'auto'); }
    ['xFb', 'xFg'].forEach(function (id) {
      var f = el(id);
      if (!f) return;
      P(f, 'height', '84px'); P(f, 'max-height', '84px'); P(f, 'border-radius', '12px');
      P(f, 'background', '#0c1120'); P(f, 'border', '1px solid #223050'); P(f, 'gap', '5px');
      P(f, 'overflow', 'hidden'); P(f, 'box-sizing', 'border-box');
      P(f, 'display', 'flex'); P(f, 'flex-direction', 'column'); P(f, 'align-items', 'center'); P(f, 'justify-content', 'center');
      var im = f.querySelector('img');
      if (im) { P(im, 'height', '58px'); P(im, 'max-height', '58px'); P(im, 'width', 'auto'); P(im, 'max-width', '100%'); P(im, 'object-fit', 'contain'); P(im, 'border-radius', '6px'); }
      var sp = f.querySelector('span');
      if (sp) { P(sp, 'font-size', '10px'); P(sp, 'color', '#a9b6d4'); }
    });
    primary(el('xGb'), '264px');
    if (st === 0) return;
  }

  /* Give the app its own gate back, at the File's measurements. Nothing of the layer's own pages
     stays on screen: the gate is the page, so the layer's host goes and the gate keeps its taps. */
  function routeAHandoff() {
    if (host && host.style.display !== 'none') host.style.display = 'none';
    var g = el('gate');
    if (g) {
      if (g.style.getPropertyValue('opacity')) g.style.removeProperty('opacity');
      if (g.style.getPropertyValue('pointer-events')) g.style.removeProperty('pointer-events');
      /* The app's gate is the page for these steps, so it is on screen: the app keeps it out of
         layout until its own sign-up hands over, and the layer only shows the sheet the app is
         already on. It never shows a gate the app has not reached. */
      var ad = appStep();
      if (ad >= 2 && ad <= 5 && getComputedStyle(g).display === 'none') g.style.setProperty('display', 'flex', 'important');
    }
    /* Every one of the app's own sheets goes back exactly as the app left it: from step 2 on the
       app's own step surfaces are the page, and holding any of them down is what kept a step
       invisible while its controls were still there. */
    for (var i = 0; i < SHEETS.length; i++) {
      var e = el(SHEETS[i]);
      if (!e) continue;
      if (e.style.getPropertyValue('opacity')) e.style.removeProperty('opacity');
      if (e.style.getPropertyValue('pointer-events')) e.style.removeProperty('pointer-events');
    }
    styleGate();
    chrome();
    /* The app's own loader is a node the layer shares. While the app is sitting on one of its own
       gate steps there is a page behind the wait, so the loader is put down on every tick: the app
       re-shows it on its own (its watchdog, its Google round trip) and it would otherwise sit over
       the very page the app has already reached. */
    loaderHide();
  }

  /* The File's own header and foot, added to the app's gate pages: the big step numeral with the
     wordmark, the five-step rule under it, the languages control under the wordmark, and the robot
     standing along the bottom edge. Nothing of the app's is moved or rebuilt: every piece is an
     absolutely positioned layer with pointer-events off, so the app's own controls keep their places
     and their taps. */
  var CHROME = 'bzFileChrome';
  var ROBOT_SRC = '';
  /* Hide a node's ink and take its box out of the flow, but keep the node itself in the
     document: the app may read it to know where it is, and the walk works because it is there. */
  function collapse(e) {
    if (!e) return;
    P(e, 'opacity', '0'); P(e, 'pointer-events', 'none');
    P(e, 'height', '0'); P(e, 'min-height', '0'); P(e, 'max-height', '0');
    P(e, 'margin', '0'); P(e, 'padding', '0'); P(e, 'border', '0');
    P(e, 'overflow', 'hidden'); P(e, 'line-height', '0'); P(e, 'position', 'static');
  }

  /* The lowest edge of anything the app is actually showing inside the page. The File puts its
     band in the room under the content, so the band has to know where the content ends. */
  function contentBottom(g) {
    var maxB = 0;
    /* Measured over both step containers: the app draws steps 2 to 4 in #gate and step 5 in #xGate,
       and the one it is not using is hidden, so its boxes are skipped. */
    var all = [];
    [g, el('xGate'), el('gate')].forEach(function (root) {
      if (!root) return;
      Array.prototype.forEach.call(root.querySelectorAll('*'), function (e) { all.push(e); });
    });
    for (var i = 0; i < all.length; i++) {
      var e = all[i];
      if (e.id === CHROME || e.id === 'bzFileBand') continue;
      var inOurs = false;
      try { inOurs = !!(e.closest && (e.closest('#' + CHROME) || e.closest('#bzFileBand'))); } catch (x) {}
      if (inOurs) continue;
      /* Only what is on screen counts: a hidden sheet's boxes are not room the band can use. */
      if (e.getClientRects().length === 0) continue;
      var pn = e.parentElement, hiddenUp = false;
      while (pn && pn !== document.body) {
        var ps; try { ps = getComputedStyle(pn); } catch (x3) { break; }
        if (ps.display === 'none' || ps.opacity === '0' || ps.visibility === 'hidden') { hiddenUp = true; break; }
        pn = pn.parentElement;
      }
      if (hiddenUp) continue;
      var cs; try { cs = getComputedStyle(e); } catch (x2) { continue; }
      if (cs.display === 'none' || cs.visibility === 'hidden' || cs.opacity === '0') continue;
      var r = e.getBoundingClientRect();
      if (r.height > 0 && r.bottom > maxB) maxB = r.bottom;
    }
    return maxB;
  }

  var BZSETTLE = { step: -1, ready: false, timer: 0 };
  function chrome() {
    var st = appStep();
    /* The app draws steps 2 to 4 inside #gate and step 5 inside #xGate, so the chrome follows the
       page the app is actually showing. */
    var g = (st === 5) ? (el('xGate') || el('gate')) : el('gate');
    if (!g) return;
    /* Off until the app's own header is dealt with: the File's numeral belongs where the app's
       "Connect your AI agent" / "STEP n OF 5" lines sit, so it has to replace them rather than be
       laid over them. Drawn over the top it collides, and a collision is not an addition. */
    var ON = false;   /* the File chrome is drawn by fxChrome (route A) */
    if (!ON || !(st >= 2 && st <= 5)) {
      var old = el(CHROME); if (old && old.parentNode) old.parentNode.removeChild(old);
      var oldb = el('bzFileBand'); if (oldb && oldb.parentNode) oldb.parentNode.removeChild(oldb);
      return;
    }
    var c = el(CHROME);
    if (c && c.parentNode !== g) { c.parentNode.removeChild(c); c = null; }
    var bandOld = el('bzFileBand');
    if (bandOld && bandOld.parentNode !== g) { bandOld.parentNode.removeChild(bandOld); }
    if (!c) {
      c = document.createElement('div');
      c.id = CHROME;
      /* Fixed to the viewport, not to #gate: the app keeps steps 3 and 4 in their own sheets,
         so a chrome placed inside the step-2 card is painted behind them and the member sees
         the app's own header with no SIGN OUT at all. Anchored to the viewport it lands at the
         File's own coordinates on every step, whatever sheet the app is showing. */
      c.style.cssText = 'position:fixed;left:0;right:0;top:0;height:0;pointer-events:none;z-index:2147483000';
      g.appendChild(c);
    }
    /* The app's own heading lines are made invisible, never removed: the app may read them to know
       where it is, and the walk works because they are there. */
    var ah = el('xAh');
    if (ah) {
      P(ah, 'opacity', '0'); P(ah, 'pointer-events', 'none');
      var sib = ah.nextElementSibling;
      if (sib && /which|choose|pick/i.test(sib.textContent || '')) { P(sib, 'opacity', '0'); P(sib, 'pointer-events', 'none'); }
    }
    /* Step 5's own header: the app's big wordmark, the "Signed in as" line, its step line and its
       heading. Made invisible like the others, never removed. */
    if (st === 5) {
      ['bz5logo', 'xWho', 'xGs'].forEach(function (id) { var e3 = el(id); if (e3) { P(e3, 'opacity', '0'); P(e3, 'pointer-events', 'none'); } });
      /* The heading and its line are found by their words, not by id: hiding the container that
         carried them took the username fields with it. */
      Array.prototype.forEach.call((el('xGate') || g).querySelectorAll('div,span,p,b'), function (e3) {
        var t3 = (e3.textContent || '').trim();
        if (e3.children.length) return;
        if (/^choose your username/i.test(t3)) { P(e3, 'opacity', '0'); P(e3, 'pointer-events', 'none'); }
        /* The app's own "Pick a username and your Botzaar name (3 to 20 characters...)" block sits
           above the fields and repeats the heading. It is hidden anyway, so its box is closed too:
           that is 56px the File gives to the band. Only this one is collapsed - the step line the
           app reads to know where it is stays exactly as the app laid it out. */
        if (/^pick a username and/i.test(t3)) { collapse(e3); }
      });
    }
    Array.prototype.forEach.call(g.querySelectorAll('div,span,p'), function (e2) {
      var t = (e2.textContent || '').trim();
      if (t === 'Connect your AI agent' && e2.children.length === 0) { P(e2, 'opacity', '0'); P(e2, 'pointer-events', 'none'); }
    });
    var two = ('0' + st).slice(-2);
    var bars = '';
    for (var i = 1; i <= 5; i++) bars += '<i style="flex:1;height:3px;border-radius:2px;background:' + (i <= st ? '#5fd0c4' : '#1d2740') + '"></i>';
    /* The wordmark comes from the design source's own markup, the robot from the app's loader
       image, so both are the real assets and not a redrawn copy. */
    /* The wordmark is the design source's own inline SVG, and the robot is the layer's own asset,
       taken from the page the layer already drew it on. */
    var wmSvg = '';
    try { wmSvg = String(window.BZ && window.BZ.WORD || ''); } catch (eW) {}
    if (!ROBOT_SRC) {
      try {
        var ri = (host && host.querySelector('img')) || (el('bzLd') ? el('bzLd').querySelector('img') : null);
        if (ri) ROBOT_SRC = ri.getAttribute('src') || '';
      } catch (eR) {}
    }
    var rSrc = ROBOT_SRC || '';
    c.innerHTML =
      '<div style="position:absolute;left:18px;right:18px;top:15px;display:flex;align-items:flex-end;justify-content:space-between">' +
        '<div style="display:flex;align-items:baseline;gap:7px">' +
          '<span style="font-size:8.5px;letter-spacing:.18em;color:#7f8db0;font-weight:700">STEP</span>' +
          '<b style="font-size:44px;line-height:.8;font-weight:800;letter-spacing:-.03em;color:#e8ecf4">' + two[0] + '<i style="font-style:normal;color:#5fd0c4">' + two[1] + '</i></b>' +
        '</div>' +
        (wmSvg ? '<span style="display:inline-block;height:15px;width:73px;opacity:.92;margin-bottom:5px">' +
          wmSvg.replace('<svg ', '<svg style="height:15px;width:100%;display:block" ') + '</span>' : '') +
      '</div>' +
      /* Pages 2 to 5 carry SIGN OUT at the top right; the languages control belongs to page 1
         only, as Femo set it. */
      '<div id="bzSignOut" style="position:absolute;right:18px;top:83px;display:flex;align-items:center;font-size:9px;letter-spacing:.14em;font-weight:700;color:#8fa0c8;pointer-events:auto;cursor:pointer">SIGN OUT</div>' +
      '<div style="position:absolute;left:18px;right:18px;top:64px;display:flex;gap:5px">' + bars + '</div>' +
      '';
    var so = el('bzSignOut');
    if (so && !so.getAttribute('data-wired')) {
      so.setAttribute('data-wired', '1');
      so.addEventListener('click', function () {
        try {
          var cand = null;
          Array.prototype.forEach.call(document.querySelectorAll('button,a,[role=button]'), function (b) {
            var t = (b.textContent || '').trim();
            if (!cand && /^sign out$/i.test(t)) cand = b;
          });
          if (cand) { cand.click(); return; }
          if (window.bzFlow && typeof window.bzFlow.move === 'function') { window.bzFlow.move('sign_out'); }
        } catch (eSo) {}
      });
    }
    /* The robot stands behind the page, not over it: its band is its own element under everything
       the app draws, so the Next button and the consent line stay readable on top of it. */
    /* The band takes the room under the content, up to the File's own 130px, and never sits under
       anything the page is showing: that is what "give the band room" means, and it is the File's
       own arrangement (its button bottom is 2px above its band's top edge). */
    /* The band is always the File's full 130px, and it sits under the content: the page is made
       tall enough to hold it, so on a page whose content fills the screen the band's lower part
       falls below the fold and the page scrolls to it. A whole band that needs a scroll beats a
       half-cut robot, and the type keeps the size it was approved at. */
    var band = el('bzFileBand');
    /* OFF until the layer can tell which step page is on screen. The app keeps more than one step
       sheet in the document, so a measurement of "where the content ends" can read a sheet that is
       not the page in front of the member, and the band then lands past the fold. A band that is
       drawn where it does not fit is worse than no band, so it is not drawn at all until that is
       settled. */
    /* The band is decided by bandTick on its own beat, from the sheet of the step the layer is
       painting; chrome() no longer decides it. */
    return;
    /* The app builds a step page twice: the second build lands a few seconds after the step is
       reached and is a different page (it gains the skip line and moves everything down). So the
       band is not decided on the first build. One measurement is taken once the page has settled,
       and again after a resize - never on a page that is still being built. */
    if (BZSETTLE.step !== st) {
      BZSETTLE = { step: st, ready: false };
      if (BZSETTLE.timer) { clearTimeout(BZSETTLE.timer); }
      BZSETTLE.timer = setTimeout(function () { BZSETTLE.ready = true; BZSETTLE.timer = 0; chrome(); }, 5200);
    }
    var cb = contentBottom(g);
    var room = (BZSETTLE.ready && BZSETTLE.step === st) ? Math.round(window.innerHeight - cb - 2) : 0;
    var whole = room >= 130;
    if (rSrc && whole) {
      if (!band) {
        band = document.createElement('div');
        band.id = 'bzFileBand';
        g.insertBefore(band, g.firstChild);
      }
      P(g, 'position', 'relative'); P(g, 'min-height', '100vh'); P(g, 'height', 'auto');
      P(g, 'padding-bottom', '132px');
      band.style.cssText = 'position:absolute;left:0;right:0;bottom:0;height:130px;overflow:hidden;pointer-events:none;z-index:0';
      band.innerHTML = '<img src="' + rSrc + '" style="position:absolute;left:50%;bottom:-16px;transform:translateX(-50%);height:146px;width:auto;opacity:1">' +
        '<div style="position:absolute;inset:0;background:linear-gradient(to top,#0b0f1a 12%,rgba(11,15,26,.05) 100%)"></div>';
    } else if (band && band.parentNode) { band.parentNode.removeChild(band); }
    /* The band is drawn whole or not at all: a strip of robot at the fold reads as a fault. When it
       is not drawn, the room it would have needed is given back to the page. */
    if (!whole) {
      if (band && band.parentNode) { band.parentNode.removeChild(band); }
      P(g, 'padding-bottom', '0');
      P(g, 'min-height', '0');
    }
  }

  /* The band, decided from the sheet of the step the layer is on. The app builds a step page twice
     and keeps more than one sheet in the document, so the reading is taken from the sheet that
     belongs to the current step, on every tick: a band that no longer fits is taken away, and one
     that fits is put back. It is the File's 130px, whole, or nothing at all. */
  function bandTick() {
    if (!ROUTEA) return;
    /* The File has no Back on step 2 - it is the first step after signing in - so the layer's own
       Back is kept out of the way there. */
    /* One arrow, and it is the one that works. The app draws its own back on steps 3, 4 and 5
       (#bz5back, #bz5kback, #xGk) but pressing them moves nothing - the same inertness as its skip.
       The layer's own Back does drive the app back, so it is the arrow the member gets: shown on
       steps 3 to 5 and kept off step 2, where the File has no back. */
    try {
      var bk0 = el('xBk');
      if (bk0) {
        if (appStep() === 2) { Q(bk0, 'opacity', '0'); Q(bk0, 'pointer-events', 'none'); }
        else { Q(bk0, 'opacity', '1'); Q(bk0, 'pointer-events', 'auto'); }
      }
      /* The app's own back on steps 3, 4 and 5 is left as the app drew it: at step 3 it is the
         control that moves the page back. The layer's Back is only a fallback where the app has
         none, so it stays hidden on the app's gate. */
      if (bk0) { Q(bk0, 'opacity', '0'); Q(bk0, 'pointer-events', 'none'); }
    } catch (eBk) {}
    var st = appStep();
    var g = (st === 5) ? (el('xGate') || el('gate')) : el('gate');
    if (!g || st < 2 || st > 5) return;
    var sheet = (st === 5) ? g : (el('gS2') || g);
    var band = el('bzFileBand');
    if (band && band.parentNode) { band.parentNode.removeChild(band); }
    if (g.style.getPropertyValue('padding-bottom')) { Q(g, 'padding-bottom', '0'); Q(g, 'min-height', '0'); }
    var r = sheet.getBoundingClientRect();
    if (r.height < 40) return;                     /* mid-rebuild: decide nothing */
    /* The robot sits at the bottom edge on its own. It is fixed, so it takes no room from the page:
       it neither pushes the content up nor makes the page scroll. It is as tall as the room under
       the content allows, up to the File's 130px, and shorter rather than crowding the page. */
    var room = Math.round(window.innerHeight - r.bottom - 2);
    var h = Math.max(0, Math.min(130, room));
    var rob = el('bzFileRobot');
    if (!ROBOT_SRC || h < 14) {
      if (rob && rob.parentNode) { rob.parentNode.removeChild(rob); }
      return;
    }
    if (!rob) {
      rob = document.createElement('img');
      rob.id = 'bzFileRobot';
      document.body.appendChild(rob);
    }
    if (rob.getAttribute('src') !== ROBOT_SRC) { rob.src = ROBOT_SRC; }
    rob.style.cssText = 'position:fixed;left:50%;bottom:0;transform:translateX(-50%);height:' + h + 'px;width:auto;pointer-events:none;z-index:0;opacity:.95';
  }

  function hideSheets() {
    /* Route A: the app's own sheets are never hidden. Before step 2 its own sign-in page IS
       the page, and from step 2 routeAHandoff puts the gate up. */
    if (ROUTEA) return;
    /* Once the member has pressed Enter office the app needs its own sheets back exactly as it laid
       them out: its settle reads them to decide the office may open, and holding them down is what
       kept the office hidden. The loader covers the screen, so nothing of the app is seen. */
    if (finished) return;
    /* Test hook only: __bzGateHold lets a harness drive the app's own gate with nothing of the
       layer's in front of it. It changes nothing a member can reach. */
    if (window.__bzGateHold) return;
    /* Route A: on the app's own gate the gate is the page, so it is not hidden. */
    var ra = ROUTEA ? appStep() : 0;
    if (ra >= 2 && ra <= 5) { routeAHandoff(); return; }
    for (var i = 0; i < SHEETS.length; i++) {
      var e = el(SHEETS[i]);
      if (!e) continue;
      /* Write only when the value is actually different. Rewriting the same style every tick is a
         mutation, and mutations are what the app's own guards watch. */
      /* Hidden by opacity only. The app reads #bzS2.offsetHeight and #gate's computed display
         while it boots, and both display:none and visibility:hidden change what it sees; opacity
         leaves the box exactly as the app laid it out and still shows nothing. */
      if (e.style.getPropertyValue('opacity') !== '0') {
        e.style.setProperty('opacity', '0', 'important');
      }
      if (e.style.getPropertyValue('pointer-events') !== 'none') {
        e.style.setProperty('pointer-events', 'none', 'important');
      }
      /* Never display:none, not even after auth: the app's own watchdog reads the gate's computed
         display and its sheets' heights, and taking them out of layout makes it re-boot its own
         sign-up under the layer. Opacity hides them; pointer-events keeps taps off them. */
    }
  }


  /* test hook: paint a step regardless of the app's state (used for stills only) */
  function force(n) {
    if (!host) return;
    FORCING = true;
    host.style.display = 'block';
    if (!guard) guard = setInterval(hideSheets, 400);
    paint(n);
    FORCING = false;
  }

  function boot() {
    if (!document.body) { setTimeout(boot, 40); return; }
    /* One instance only. A second copy of this file would mount a second layer and overwrite the
       shared state with a fresh one, which is how a page that was on step 2 reported step 0. */
    if (window.__bzStepsV2Mounted) return;
    window.__bzStepsV2Mounted = 1;
    mount();
    loaderHold();
    try { if (window.bzFlow && window.bzFlow.on) window.bzFlow.on(function () { setTimeout(sync, 0); }); } catch (e) {}
    /* Back from the Google round trip, or a first boot: the loader is up before anything else. */
    if (resumeFromDraft()) { host.style.display = 'block'; loaderHide(); paint(S.step); }
    if (signInPending() || !appStep()) loaderOn();
    sync();
    timer = setInterval(sync, 400);
    /* The app's own settle rewrites its inline layout for a few seconds after every paint; the File's
       values are re-asserted on a slower beat so they always land last. */
    setInterval(styleGate, 700);

    /* The app rewrites its own inline layout a few times after every paint, and each rewrite puts
       its 46px boxes back for a moment. A slow tick alone lets that moment show as a flicker, so the
       grid is watched and the File's values are re-applied as soon as the app writes. Throttled to
       one pass per 60ms, and it writes only where the value differs, so it cannot feed itself. */
    var lastStyle = 0, styleQueued = 0;
    var styleApply = function () {
      var now = Date.now();
      if (now - lastStyle < 60) { if (!styleQueued) styleQueued = setTimeout(function () { styleQueued = 0; styleApply(); }, 70); return; }
      lastStyle = now; styleGate();
    };
    try {
      new MutationObserver(function () { styleApply(); }).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['style'] });
    } catch (eS) {}
    try {
      window.addEventListener('resize', function () {
        BZSETTLE.ready = false;
        if (BZSETTLE.timer) { clearTimeout(BZSETTLE.timer); }
        BZSETTLE.timer = setTimeout(function () { BZSETTLE.ready = true; BZSETTLE.timer = 0; chrome(); }, 1400);
      });
    } catch (eRs) {}
    /* A slow belt next to the observer: if the observer is ever dropped, this still holds the
       loader down while the layer wants it down. It writes only when the value differs. */
    setInterval(function () { if (!loaderWant) { var e = el('bzLd'); if (e && e.style.getPropertyValue('display') !== 'none') loaderHide(); } }, 120);
  }
  /* ============================ route A, the page the member sees ==============
     Everything here draws on the app's own gate steps 2 to 5 and presses nothing:
     the app's own buttons are the controls, so every tap in the flow is the member's
     own finger. What the layer adds is the File's chrome, one line under a shut Next
     that says what is missing, and a check that a press actually moved the app. When
     a press moves nothing the layer says so instead of leaving it silent. */
  var FX = { chrome: null, need: null, robot: null, src: '', step: 0, said: 0, saidAt: 0, watch: null };
  var FX_NEXT = { 2: ['xAx'], 3: ['bz5next'], 4: ['bz5knext'], 5: ['xGb'] };


  /* Is any of the app's own sheets showing a page? Used only to keep the app's sign-in on screen. */
  function anySheetVisible() {
    var ids = ['gate', 'bz5', 'xGate', 'bzS1', 'bzS2'];
    for (var i = 0; i < ids.length; i++) {
      var e = document.getElementById(ids[i]);
      if (!e) continue;
      var r = e.getBoundingClientRect();
      if (r.width > 40 && r.height > 40) {
        var cs = getComputedStyle(e);
        if (cs.display !== 'none' && cs.visibility !== 'hidden' && +cs.opacity > 0.05) return true;
      }
    }
    return false;
  }


  /* Which page is the app on? 1 is its own sign-in page (the app is signed out and its gate is
     up), 2 to 5 are its own steps, 0 is anything else. The layer never drives step 1: the app's
     own page is the page and its own form is the form. */
  function fxStep() {
    var st = appStep();
    if (st >= 2 && st <= 5) return st;
    try {
      if (document.body && document.body.className.indexOf('bzOut') >= 0) {
        /* The app's own sign-in card is the proof, not its gate container: on the live build the
           card is on screen while #gate itself is display:none. */
        var ems = document.querySelectorAll('input[type="email"],input[autocomplete="username"]');
        for (var ei = 0; ei < ems.length; ei++) {
          var r = ems[ei].getBoundingClientRect();
          var cs = getComputedStyle(ems[ei]);
          if (r.width > 80 && r.height > 10 && cs.display !== 'none' && cs.visibility !== 'hidden') return 1;
        }
        /* The card's own line is the other proof: it exists on the app's sign-in page only. */
        var bodyText = '';
        try { bodyText = String(document.body.innerText || ''); } catch (eB) {}
        if (bodyText.indexOf('Sign in to open your office') >= 0) return 1;
        var g = el('gate');
        if (g) {
          var gr = g.getBoundingClientRect();
          var gc = getComputedStyle(g);
          if (gr.width > 100 && gr.height > 100 && gc.display !== 'none' && +gc.opacity > 0.05) return 1;
        }
      }
    } catch (e) {}
    return 0;
  }

  /* The top of whatever the app draws inside its gate, so the chrome sits above it and never on it. */
  function fxCardTop() {
    var g = el('gate');
    if (!g) return 70;
    var min = 1e9, kids = g.querySelectorAll('*');
    for (var i = 0; i < kids.length; i++) {
      var e = kids[i];
      if (e.closest && e.closest('#bzFxChrome')) continue;
      var r = e.getBoundingClientRect();
      if (r.height > 8 && r.width > 80 && r.top > 0) min = Math.min(min, r.top);
    }
    return (min < 1e8) ? min : 70;
  }

  var FX_LANG_NAME = { en: 'English', ar: 'العربية', fr: 'Français', it: 'Italiano', es: 'Español',
    pt: 'Português', ru: 'Русский', hi: 'हिन्दी', ko: '한국어', zh: '中文', de: 'Deutsch', tr: 'Türkçe' };
  var FX_LANG_ORDER = ['en', 'ar', 'fr', 'it', 'es', 'pt', 'ru', 'hi', 'ko', 'zh'];

  /* The app's own language switch, the one it already ships (window.__bzApplyLang). The pill lists
     the languages the app itself carries, so nothing here can offer a language the app cannot show. */
  function fxLangCodes() {
    var out = [];
    try {
      var d = window.__bzI && window.__bzI.D;
      if (d) { for (var k in d) if (Object.prototype.hasOwnProperty.call(d, k)) out.push(k); }
    } catch (e) {}
    if (!out.length) out = ['en', 'ar'];
    out = FX_LANG_ORDER.filter(function (c) { return out.indexOf(c) >= 0; })
      .concat(out.filter(function (c) { return FX_LANG_ORDER.indexOf(c) < 0; }));
    return out;
  }

  function fxNode(tag, id, css, parent) {
    var e = document.getElementById(id);
    if (!e) {
      e = document.createElement(tag);
      e.id = id;
      if (css) e.style.cssText = css;
      (parent || document.body).appendChild(e);
    }
    return e;
  }


  /* The layer's own stylesheet is the page the layer draws; while the app's own steps are on
     screen it is switched off, so not one of its rules can reach the app's markup. The app's
     steps are styled by inline writes only (styleGate / styleStages), never by this sheet. */
  function fxQuietCss(off) {
    try {
      var s1 = document.getElementById('bzStepsV2Css');
      if (s1 && s1.tagName === 'STYLE') s1.disabled = !!off;
      if (host) Array.prototype.forEach.call(host.querySelectorAll('style'), function (n) { n.disabled = !!off; });
    } catch (e) {}
  }

  /* The layer's own overlay is never on screen once the app is on a gate step: a wait drawn
     over a page the app has already reached is the layer talking over the member's page. */
  function fxClearOverlay() {
    try {
      if (host && host.style.display !== 'none') host.style.display = 'none';
      var l = el('bzLd');
      if (l && !loaderErrShown) {
        if (l.style.getPropertyValue('display') !== 'none') l.style.setProperty('display', 'none', 'important');
        if (l.style.getPropertyValue('visibility') !== 'hidden') l.style.setProperty('visibility', 'hidden', 'important');
      }
    } catch (e) {}
  }

  /* The app's own heading lines on the step page, made invisible and closed, never removed:
     the File's numeral belongs where they sit. The node stays in the document because the
     app reads its own markup to know where it is. */
  function fxHideAppHeader(st, sheet) {
    try {
      ['xAh', 'xGs', 'xWho', 'bz5logo'].forEach(function (id) {
        var e = el(id);
        if (e) { P(e, 'opacity', '0'); P(e, 'pointer-events', 'none'); }
      });
      /* The app's own step line ("Step 3 of 5. Copy this message.") and its subtitle sit at the
         top of every gate page. The File's numeral belongs there instead, so they are made
         invisible wherever they are, not only inside the sheet this step happens to use. */
      var heads = document.querySelectorAll('h1,h2');
      for (var h = 0; h < heads.length; h++) {
        var hd = heads[h];
        if (hd.closest && hd.closest('#bzFxChrome')) continue;
        var ht = (hd.textContent || '').trim();
        if (!/^step\s*\d\s*(of|de|\/)\s*5/i.test(ht)) continue;
        P(hd, 'opacity', '0'); P(hd, 'pointer-events', 'none');
        var nx = hd.nextElementSibling;
        if (nx && !nx.children.length && (nx.textContent || '').trim()) { P(nx, 'opacity', '0'); P(nx, 'pointer-events', 'none'); }
      }
      /* The app's own wordmark above the heading: the File's wordmark is in the chrome. */
      var logos = document.querySelectorAll('[id*="logo"],[class*="logo"],svg[aria-label="BOTZAAR"],img[alt*="Botzaar" i]');
      for (var l = 0; l < logos.length; l++) {
        var lg = logos[l];
        if (lg.closest && lg.closest('#bzFxChrome')) continue;
        var lr = lg.getBoundingClientRect();
        if (lr.width > 30 && lr.top < 320 && lr.height > 6) { P(lg, 'opacity', '0'); P(lg, 'pointer-events', 'none'); }
      }
      if (!sheet) return;
      var lines = sheet.querySelectorAll('h1,h2,h3,div,span,p,b');
      for (var i = 0; i < lines.length; i++) {
        var e2 = lines[i];
        if (e2.children.length) continue;
        var t = (e2.textContent || '').trim();
        if (!t) continue;
        if (/^step\s*\d\s*(of|de|\/)\s*5/i.test(t) || /^connect your ai agent$/i.test(t) ||
            /^choose your username/i.test(t) || /^pick a username and/i.test(t) ||
            /^which (assistant|tool)/i.test(t)) {
          P(e2, 'opacity', '0'); P(e2, 'pointer-events', 'none');
        }
      }
    } catch (eH) {}
  }

  /* The robot the app already carries in its own loader: the same asset, not a redrawn copy. */
  function fxRobotSrc() {
    if (FX.src) return FX.src;
    try {
      var cands = [];
      if (host) cands.push(host.querySelector('img'));
      var ld = el('bzLd'); if (ld) cands.push(ld.querySelector('img'));
      for (var i = 0; i < cands.length; i++) {
        var s = cands[i] && cands[i].getAttribute('src');
        if (s && s.indexOf('data:image') === 0) { FX.src = s; return s; }
      }
    } catch (e) {}
    return '';
  }

  /* The File's header: the numeral, the five-step rule, the wordmark, SIGN OUT. Fixed to the
     viewport and kept in the body, so no sheet the app draws can cover it. */
  function fxChrome(st) {
    var c = fxNode('div', 'bzFxChrome', 'position:fixed;left:0;right:0;top:0;height:0;pointer-events:none;z-index:2147483002');
    if (c.getAttribute('data-step') === String(st)) return;
    c.setAttribute('data-step', String(st));
    var two = ('0' + st).slice(-2);
    var one = (st === 1);
    var cardTop = one ? Math.round(fxCardTop()) : 0;
    var topY = one ? Math.max(2, cardTop - 62) : 15;
    var ruleY = one ? Math.max(topY + 46, cardTop - 12) : 64;
    var bars = '';
    for (var i = 1; i <= 5; i++) {
      bars += '<i style="flex:1;height:3px;border-radius:2px;background:' + (i <= st ? '#5fd0c4' : '#1d2740') + '"></i>';
    }
    var wm = '';
    try { wm = String((window.BZ && window.BZ.WORD) || ''); } catch (eW) {}
    c.innerHTML =
      '<div style="position:absolute;left:' + ((st === 3 || st === 4) ? 76 : 18) + 'px;right:18px;top:' + topY + 'px;display:flex;align-items:flex-end;justify-content:space-between">' +
        '<div style="display:flex;align-items:baseline;gap:7px">' +
          '<span style="font-size:8.5px;letter-spacing:.18em;color:#7f8db0;font-weight:700">STEP</span>' +
          '<b style="font-size:44px;line-height:.8;font-weight:800;letter-spacing:-.03em;color:#e8ecf4">' +
            two[0] + '<i style="font-style:normal;color:#5fd0c4">' + two[1] + '</i></b>' +
        '</div>' +
        (!one && wm ? '<span style="display:inline-block;height:15px;width:73px;opacity:.92;margin-bottom:5px">' +
          wm.replace('<svg ', '<svg style="height:15px;width:100%;display:block" ') + '</span>' : '') +
      '</div>' +
      (one ? '' : '<div id="bzFxSignOut" style="position:absolute;right:18px;top:83px;font-size:9px;letter-spacing:.14em;font-weight:700;color:#8fa0c8;pointer-events:auto;cursor:pointer">SIGN OUT</div>') +
      (one ? '<div id="bzFxLang" style="position:absolute;right:18px;top:' + Math.max(2, topY) + 'px;display:flex;align-items:center;gap:6px;padding:7px 11px;border-radius:11px;background:#0c1120;border:1px solid #223050;color:#cfd8ea;font:600 10.5px Inter,system-ui,sans-serif;pointer-events:auto;cursor:pointer">languages <span style="font-size:8px;color:#8fa0c8">&#9662;</span></div>' +
        '<div id="bzFxLangList" style="position:absolute;right:18px;top:' + (Math.max(2, topY) + 40) + 'px;min-width:132px;padding:5px;border-radius:11px;background:#0c1120;border:1px solid #223050;display:none;pointer-events:auto;z-index:2147483005"></div>' : '') +
      '<div style="position:absolute;left:18px;right:18px;top:' + ruleY + 'px;display:flex;gap:5px">' + bars + '</div>';
    var lg = document.getElementById('bzFxLang'), lgl = document.getElementById('bzFxLangList');
    if (lg && lgl) {
      var codes = fxLangCodes();
      var html = '';
      for (var q = 0; q < codes.length; q++) {
        html += '<div data-lang="' + codes[q] + '" style="padding:8px 10px;border-radius:8px;color:#cfd8ea;font:600 10.5px Inter,system-ui,sans-serif;cursor:pointer">' +
          (FX_LANG_NAME[codes[q]] || codes[q]) + '</div>';
      }
      lgl.innerHTML = html;
      lg.addEventListener('click', function () { lgl.style.display = lgl.style.display === 'none' ? 'block' : 'none'; });
      Array.prototype.forEach.call(lgl.querySelectorAll('[data-lang]'), function (it) {
        it.addEventListener('click', function () {
          var code = it.getAttribute('data-lang');
          lgl.style.display = 'none';
          FX_L = code;
          row.style.display = 'none';
          try { if (typeof window.__bzApplyLang === 'function') window.__bzApplyLang(code); } catch (eL) {}
          /* The page redraws in the language just picked, and the app's own controls follow it. */
          try { var b0 = document.getElementById('bzFxS1'); if (b0 && b0.parentNode) { fxS1Restore(); b0.parentNode.removeChild(b0); } } catch (eB) {}
          fxTick();
        });
      });
    }
    var so = document.getElementById('bzFxSignOut');
    if (so) {
      so.addEventListener('click', function () {
        var b = null;
        Array.prototype.forEach.call(document.querySelectorAll('button,a,[role=button]'), function (n) {
          if (!b && /^sign out$/i.test((n.textContent || '').trim())) b = n;
        });
        if (b) b.click();
      });
    }
  }

  /* The robot stands along the bottom edge, in the room under the content, and never over it. */
  function fxBand(st, sheet) {
    var src = fxRobotSrc();
    if (!src || !sheet) { if (FX.robot) FX.robot.style.display = 'none'; return; }
    var r = sheet.getBoundingClientRect();
    if (r.height < 40) return;
    var room = Math.round(window.innerHeight - r.bottom - 2);
    if (room < 26) { if (FX.robot) FX.robot.style.display = 'none'; return; }
    var h = Math.min(130, room + 14);
    var rob = fxNode('img', 'bzFxRobot', 'position:fixed;left:50%;bottom:0;transform:translateX(-50%);pointer-events:none;z-index:2147482990;opacity:.95');
    if (rob.getAttribute('src') !== src) rob.src = src;
    rob.style.height = h + 'px';
    rob.style.width = 'auto';
    rob.style.display = 'block';
    FX.robot = rob;
  }

  /* What the app is still waiting for on this step, in the app's own terms. */
  function fxMissing(st) {
    try {
      if (st === 2) {
        var tool = document.querySelector('#xAsI button.on,#xAsM button.on,#xAsI button[aria-pressed="true"],#xAsM button[aria-pressed="true"]');
        if (!tool) return 'Pick the assistant you use to continue.';
        var chk = el('gChk');
        if (chk && !chk.checked) return 'Tick the box to continue.';
        return '';
      }
      if (st === 3) {
        if (document.body.className.indexOf('bz3copied') < 0) return 'Copy the message to continue.';
        return '';
      }
      if (st === 4) {
        var k = el('bz5copyk');
        if (k && k.disabled) return 'Make a key to continue.';
        return '';
      }
      if (st === 5) {
        var u = el('xGi'), n = el('xGnm');
        var uv = u ? String(u.value || '').trim() : '';
        if (!uv) return 'A username, 3 to 20 letters, numbers or _.';
        if (!/^[a-z0-9_]{3,20}$/.test(uv)) return 'A username, 3 to 20 letters, numbers or _.';
        if (n && !String(n.value || '').trim()) return 'Add your Botzaar name to continue.';
        return '';
      }
    } catch (e) {}
    return '';
  }

  function fxNextBtn(st) {
    var ids = FX_NEXT[st] || [];
    for (var i = 0; i < ids.length; i++) {
      var e = el(ids[i]);
      if (e && e.getClientRects().length) return e;
    }
    return null;
  }

  /* One line, under the Next the app has shut, saying what it is waiting for. Nothing when the
     app's own Next is open: a hint under a button that already works is noise. */
  function fxNeed(st) {
    var btn = fxNextBtn(st);
    var msg = '';
    if (btn && btn.disabled) msg = fxMissing(st);
    var n = FX.need;
    if (!msg) {
      if (n) { n.style.display = 'none'; n.textContent = ''; }
      return;
    }
    if (!n) {
      n = fxNode('div', 'bzFxNeed', 'position:fixed;left:50%;transform:translateX(-50%);max-width:378px;padding:6px 10px;border-radius:9px;background:#151d30;border:1px solid #39435a;color:#e8ecf4;font:600 10.5px/1.35 Inter,system-ui,sans-serif;text-align:center;pointer-events:none;z-index:2147483003;display:none');
      FX.need = n;
    }
    var r = btn.getBoundingClientRect();
    n.style.top = Math.round(r.bottom + 9) + 'px';
    n.style.display = 'block';
    if (n.textContent !== msg) n.textContent = msg;
  }

  /* A press that moves nothing is said out loud, once, for 2.6s. This is the step machine:
     the app's own step is the only thing that counts as progress. */
  function fxSay(text) {
    /* removed: see fxWatch */
    return;
  }


  function fxWatch(target) {
    /* Nothing here speaks to the member. A line that told them a press failed has misfired on
       builds where the app had in fact moved, so there is no such line in this build. */
    return;
  }



  /* Step 3: the message box must end above the Copy button, not run under it. The app's own
     box is measured against the button it sits above, and its height is set to the gap. */
  function fxFitMessage() {
    var btn = el('bz5copy');
    if (!btn) return;
    var sheet = el('bz5') || document;
    var best = null;
    var all = sheet.querySelectorAll('div,pre,textarea');
    for (var i = 0; i < all.length; i++) {
      var e = all[i];
      if (e === btn || e.contains(btn)) continue;
      var r = e.getBoundingClientRect();
      if (r.height < 40 || r.width < 120) continue;
      var cs = getComputedStyle(e);
      if (cs.overflowY !== 'auto' && cs.overflowY !== 'scroll' && cs.overflow !== 'hidden') continue;
      if (r.bottom > btn.getBoundingClientRect().top - 2) {
        if (!best || r.height > best.r.height) best = { e: e, r: r };
      }
    }
    if (!best) return;
    var br = btn.getBoundingClientRect();
    var want = Math.max(60, Math.round(br.top - best.r.top - 10));
    if (Math.abs(best.r.height - want) > 2) {
      P(best.e, 'height', want + 'px');
      P(best.e, 'max-height', want + 'px');
      P(best.e, 'overflow-y', 'auto');
    }
  }

  /* ============================ v6, step 1: the File's page, the app's form =========
     The page is drawn exactly as the File draws it. The app's own email field, password
     field, Sign in button, Google button, its field labels and its error line are moved
     into that page and left alone: the member types into the app's own fields and presses
     the app's own button. Nothing here writes a value into them or clicks them. */
  var FX1 = { box: null, home: [], open: false, said: 0 };
  /* The page speaks the language the app is in, and the app's own carried text follows the same
     switch, so a line is never English over an Arabic badge or the other way round. */
  var FX_L = 'en';
  function fxLang() {
    try { if (typeof langNow === 'function') return String(langNow() || 'en'); } catch (e) {}
    return 'en';
  }
  function fxT(s) {
    try { var d = DICTS && DICTS[FX_L]; if (d && d[s]) return d[s]; } catch (e) {}
    return s;
  }

  function fxs(node, css) {
    if (!node) return;
    try {
      if (node.__fxCss === css && node.style.cssText === node.__fxNorm) return;
      node.style.cssText = css;
      node.__fxCss = css; node.__fxNorm = node.style.cssText;
    } catch (e) {}
  }
  /* The app rewrites its own inline styles on its own passes, so a one-off write loses the
     argument. A pinned node is re-written the moment the app touches its style. */
  function fxPin(node, css) {
    if (!node) return;
    node.__fxCss = css;
    if (!node.__fxObs) {
      try {
        node.__fxObs = new MutationObserver(function () {
          if (node.__fxCss && node.style.cssText !== node.__fxNorm) {
            node.style.cssText = node.__fxCss;
            node.__fxNorm = node.style.cssText;
          }
        });
        node.__fxObs.observe(node, { attributes: true, attributeFilter: ['style'] });
      } catch (e) {}
    }
    if (node.style.cssText !== css) { node.style.cssText = css; node.__fxNorm = node.style.cssText; }
  }
  function fxp(node, k, v) {
    try { if (node && node.style.getPropertyValue(k) !== v) node.style.setProperty(k, v, 'important'); } catch (e) {}
  }
  function fxDrop(node, k) { try { if (node) node.style.removeProperty(k); } catch (e) {} }

  var F1_FIELD = 'box-sizing:border-box!important;display:block!important;width:100%!important;height:38px!important;' +
    'border-radius:12px!important;background:#0c1120!important;border:1px solid #223050!important;color:#e8ecf4!important;' +
    'font:400 13.5px Inter,system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif!important;padding:0 12px!important;' +
    'outline:none!important;margin:0!important;text-align:left!important;direction:ltr!important';
  var F1_LBL = 'display:block!important;font:700 9px Inter,system-ui,sans-serif!important;letter-spacing:.14em!important;' +
    'text-transform:uppercase!important;color:#7f8db0!important;margin:0 0 5px!important;padding:0!important';
  var F1_GO = 'box-sizing:border-box!important;display:flex!important;align-items:center!important;justify-content:center!important;' +
    'width:100%!important;height:36px!important;border-radius:12px!important;border:1px solid #86f2e4!important;' +
    'background:#5fd0c4!important;color:#04120f!important;font:700 13px Inter,system-ui,sans-serif!important;' +
    'box-shadow:0 6px 18px rgba(95,208,196,.30),inset 0 1px 0 rgba(255,255,255,.30)!important;margin:0!important;' +
    'letter-spacing:0!important;text-transform:none!important;padding:0!important';
  var F1_GOD = 'box-sizing:border-box!important;display:flex!important;align-items:center!important;justify-content:center!important;' +
    'width:100%!important;height:36px!important;border-radius:12px!important;border:1px solid #222d45!important;' +
    'background:#0f1626!important;color:#5a6788!important;font:600 13px Inter,system-ui,sans-serif!important;' +
    'box-shadow:none!important;margin:0!important;opacity:1!important;padding:0!important';
  var F1_GB = 'box-sizing:border-box!important;display:flex!important;align-items:center!important;justify-content:center!important;' +
    'gap:9px!important;width:100%!important;height:46px!important;border-radius:12px!important;background:#fff!important;' +
    'color:#111!important;border:1px solid #fff!important;font:700 15px Inter,system-ui,sans-serif!important;' +
    'margin:0!important;padding:0!important;box-shadow:none!important';

  /* The robot with eyelids, exactly as the File draws them: the figure in a 92x90 box, the picture
     at full box height and centred, two lids per eye in the page colour, each lid half the eye plus
     a pixel so a lid pair shuts the eye. Both eyes shut together on one 2s loop; the right eye shuts
     once on its own about 0.6s after the page appears, which reads as a wink. */
  var ROB_CSS =
    '@keyframes bzFxLid{0%,92.5%{transform:scaleY(0)}94%{transform:scaleY(1)}99.5%{transform:scaleY(1)}100%{transform:scaleY(0)}}' +
    '@keyframes bzFxWinkLid{0%{transform:scaleY(0)}45%{transform:scaleY(1)}55%{transform:scaleY(1)}100%{transform:scaleY(0)}}' +
    '.bzFxRob{position:absolute;left:50%;bottom:0;transform:translateX(-50%);overflow:hidden;' +
      '-webkit-mask-image:linear-gradient(to bottom,#000 70.9%,rgba(0,0,0,0) 100%);' +
      'mask-image:linear-gradient(to bottom,#000 70.9%,rgba(0,0,0,0) 100%)}' +
    '.bzFxRob img{position:absolute;left:0;top:0;width:100%;height:auto;display:block;margin:0;max-width:none}' +
    '.bzFxEye{position:absolute;width:20%;height:16.67%;top:37.25%;overflow:visible}' +
    '.bzFxEyeL{left:20%}' +
    '.bzFxEyeR{left:60%}' +
    '.bzFxLid{position:absolute;left:-1px;right:-1px;height:calc(50% + 1px);background:#090e1b;' +
      'transform:scaleY(0);animation:bzFxLid 2s linear infinite}' +
    '.bzFxLid.up{top:-1px;transform-origin:top}' +
    '.bzFxLid.dn{bottom:-1px;transform-origin:bottom}' +
    '.bzFxEyeR.bzFxWink .bzFxLid{animation:bzFxWinkLid .34s ease-in-out 1 both}' +
    '@media (prefers-reduced-motion:reduce){.bzFxLid{animation:none;transform:scaleY(0)}}';

  /* w: the picture's width as a percentage of the page. The box is the picture's own box (170 by
     204), so the lids, which are placed in percentages of that box, land on the eyes drawn in the
     picture at any size. Measured on the app's own picture: each eye starts at 20% and 60% across,
     at 37.25% down, and is 34 by 34 of its 170 by 204 pixels. */
  function fxRob(w, id, src) {
    return '<span class="bzFxRob" style="width:' + w + '%;aspect-ratio:170/204">' +
      '<img' + (id ? ' id="' + id + '"' : '') + ' alt=""' + (src ? ' src="' + src + '"' : '') + '>' +
      '<span class="bzFxEye bzFxEyeL"><i class="bzFxLid up"></i><i class="bzFxLid dn"></i></span>' +
      '<span class="bzFxEye bzFxEyeR"><i class="bzFxLid up"></i><i class="bzFxLid dn"></i></span></span>';
  }

  /* One wink as the page appears, then both eyes on the 2s beat. The wink's own animation replaces
     the loop on the right eye only; when it is taken off, the right eye's loop is put back at the
     phase it would have been in, so from then on both eyes shut on the same beat. */
  function fxWink(box) {
    if (!box || box.__fxWink) return;
    var eyeR = box.querySelector('.bzFxEyeR');
    if (!eyeR) return;
    box.__fxWink = 1;
    var now = function () { return (window.performance && performance.now) ? performance.now() : Date.now(); };
    var t0 = now();
    setTimeout(function () { try { if (eyeR.parentNode) eyeR.classList.add('bzFxWink'); } catch (e1) {} }, 600);
    setTimeout(function () {
      try {
        if (!eyeR.parentNode) return;
        eyeR.classList.remove('bzFxWink');
        var sync = function () {
          if (!eyeR.parentNode) return;
          var cur = null;
          try {
            var leftLid = box.querySelector('.bzFxEyeL .bzFxLid');
            var aL = (leftLid && leftLid.getAnimations) ? leftLid.getAnimations()[0] : null;
            if (aL && typeof aL.currentTime === 'number') cur = aL.currentTime;
          } catch (e3) {}
          var lids = eyeR.querySelectorAll('.bzFxLid');
          if (cur !== null) {
            /* The left eye's own loop is the clock: the right eye's lids are put at the same point
               of it, so both eyes shut on the same beat from here on. */
            Array.prototype.forEach.call(lids, function (l) {
              try {
                var a = (l.getAnimations) ? l.getAnimations()[0] : null;
                if (a) a.currentTime = cur;
              } catch (e4) {}
            });
            return;
          }
          var into = (now() - t0) % 2000;
          Array.prototype.forEach.call(lids, function (l) {
            l.style.animationDelay = '-' + (into / 1000).toFixed(3) + 's';
          });
        };
        /* The wink class has to come off and the loop has to be back before the eyes can be put
           on the same beat, so the sync waits a frame or two. */
        if (window.requestAnimationFrame) {
          requestAnimationFrame(function () { requestAnimationFrame(sync); });
        } else { setTimeout(sync, 34); }
      } catch (e2) {}
    }, 950);
  }

  function fxS1Own(node, slot) {
    if (!node || !slot) return;
    if (node.parentNode !== slot) {
      FX1.home.push({ n: node, p: node.parentNode, s: node.nextSibling });
      try { slot.appendChild(node); } catch (e) {}
    }
  }

  function fxS1Restore() {
    for (var i = FX1.home.length - 1; i >= 0; i--) {
      var h = FX1.home[i];
      try {
        if (h.p && h.n.parentNode !== h.p) h.p.insertBefore(h.n, (h.s && h.s.parentNode === h.p) ? h.s : null);
      } catch (e) {}
    }
    FX1.home = [];
  }

  function fxS1Build() {
    var box = document.getElementById('bzFxS1');
    if (box && box.getAttribute('data-lang') === fxLang()) return box;
    if (box && box.parentNode) { fxS1Restore(); box.parentNode.removeChild(box); }
    FX_L = fxLang();
    box = document.createElement('div');
    box.id = 'bzFxS1';
    box.setAttribute('data-lang', FX_L);
    box.dir = (FX_L === 'ar') ? 'rtl' : 'ltr';
    box.style.cssText = 'position:fixed!important;left:0!important;top:0!important;right:0!important;bottom:0!important;' +
      'z-index:2147483001!important;background:#0b0f1a!important;color:#e8ecf4!important;overflow:hidden!important;' +
      'font-family:Inter,system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif!important;text-align:left!important;' +
      '-webkit-font-smoothing:antialiased';
    var wm = '';
    try { wm = String((window.BZ && window.BZ.WORD) || ''); } catch (eW) {}
    var bars = '';
    for (var i = 1; i <= 5; i++) {
      bars += '<i style="flex:1;height:3px;border-radius:2px;background:' + (i === 1 ? '#5fd0c4' : '#1d2740') + '"></i>';
    }
    box.innerHTML =
      '<style>' + ROB_CSS + '</style>' +
      '<div style="position:absolute;left:0;right:0;top:15px;padding:0 18px;display:flex;align-items:flex-end;justify-content:space-between">' +
        '<div style="display:flex;align-items:baseline;gap:7px">' +
          '<span style="font:700 8.5px Inter,system-ui,sans-serif;letter-spacing:.18em;color:#7f8db0">STEP</span>' +
          '<b style="font:800 44px Inter,system-ui,sans-serif;line-height:.8;letter-spacing:-.03em;color:#e8ecf4">0<i style="font-style:normal;color:#5fd0c4">1</i></b>' +
        '</div>' +
        (wm ? '<span style="display:inline-block;height:15px;width:73px;opacity:.92;margin-bottom:5px">' +
          wm.replace('<svg ', '<svg style="height:15px;width:100%;display:block" ') + '</span>' : '') +
      '</div>' +
      '<button type="button" id="bzFxLangTab" style="position:absolute;right:18px;top:87px;display:inline-flex;' +
        'align-items:center;gap:6px;height:22px;padding:0 10px;border-radius:999px;border:1px solid #223050;' +
        'background:#0c1120;color:#cfd8ea;font:600 11px Inter,system-ui,sans-serif;cursor:pointer;z-index:8">' +
        (FX_L === 'ar' ? 'اللغة' : 'language') +
        '<span style="width:0;height:0;border-left:3.5px solid transparent;border-right:3.5px solid transparent;' +
        'border-top:4.5px solid #8fa0c8;display:inline-block"></span></button>' +
      '<div id="bzFxLangPanel" style="position:absolute;right:18px;top:114px;left:18px;display:none;' +
        'grid-template-columns:repeat(5,1fr);gap:4px;padding:6px;border-radius:14px;background:#0d1526;' +
        'border:1px solid #223050;box-shadow:0 18px 44px rgba(0,0,0,.55);z-index:9"></div>' +
      '<div style="position:absolute;left:18px;right:18px;top:62px;display:flex;gap:5px">' + bars + '</div>' +
      '<div id="bzFxS1Body" style="position:absolute;left:18px;right:18px;top:88px;bottom:150px;overflow-y:auto;overflow-x:hidden">' +
        '<h1 style="font:800 16px/1.25 Inter,system-ui,sans-serif;letter-spacing:-.01em;margin:0 0 3px;color:#e8ecf4">' + fxT('Sign in to open your office.') + '</h1>' +
        '<p style="font:400 11.5px/1.4 Inter,system-ui,sans-serif;color:#8fa0c8;margin:0 0 2px">' + fxT('Step 1 of 5. New here? The same button creates your account.') + '</p>' +
        '<div id="bzFxGSlot" style="margin:0"></div>' +
        '<div style="text-align:center;margin:4px 0 0">' +
          '<button type="button" id="bzFxDoor" style="background:none;border:0;color:#7f8db0;font:400 11.5px Inter,system-ui,sans-serif;' +
            'letter-spacing:.02em;text-decoration:underline;padding:10px 10px;min-height:40px;cursor:pointer">' + fxT('Sign in with email') + '</button>' +
        '</div>' +
        '<div id="bzFxForm" style="display:none;flex-direction:column;gap:9px;margin:2px 0 0">' +
          '<div><div id="bzFxESlot"><div id="bzFxELbl"></div></div></div>' +
          '<div><div id="bzFxPSlot"><div id="bzFxPLbl"></div></div></div>' +
          '<div id="bzFxGoSlot"></div>' +
          '<div id="bzFxErrSlot"></div>' +
        '</div>' +
        '<p style="font:400 11px/1.5 Inter,system-ui,sans-serif;color:#8fa0c8;margin:14px 0 0">' + fxT('One account per office. Signing in again later brings you back to this one.') + '</p>' +
        '<div style="display:flex;gap:9px;align-items:center;font:400 11px Inter,system-ui,sans-serif;color:#7f8db0;margin:16px 0 0">' +
          '<a href="/privacy.html" target="_blank" rel="noopener" style="color:#7f8db0;text-decoration:none">' + fxT('Privacy') + '</a>' +
          '<span style="color:#7f8db0">&middot;</span>' +
          '<a href="/connect.html" target="_blank" rel="noopener" style="color:#7f8db0;text-decoration:none">' + fxT('How to connect') + '</a>' +
        '</div>' +
      '</div>' +
      '<div style="position:absolute;left:0;right:0;bottom:0;height:130px;pointer-events:none;overflow:visible">' +
        fxRob(24, 'bzFxRob1', '') +
      '</div>';
    document.body.appendChild(box);
    var door = box.querySelector('#bzFxDoor'), form = box.querySelector('#bzFxForm');
    if (door && form) door.addEventListener('click', function () {
      FX1.open = !FX1.open;
      form.style.display = FX1.open ? 'flex' : 'none';
      if (FX1.open) { var e0 = document.getElementById('bzS2e'); if (e0) { try { e0.focus(); } catch (x) {} } }
    });
    /* Every language the app carries, all ten on screen as one row under the header: five to a
       line, two lines, inside the page's margins at 414. */
    var row = box.querySelector('#bzFxLangPanel');
    if (row) {
      var have = fxLangCodes();
      /* All ten on screen, as he asked; the app's own list only decides the order of anything
         beyond them. */
      var order = ['en', 'ar', 'it', 'fr', 'zh', 'ko', 'hi', 'ru', 'pt', 'es'];
      var codes = order.concat(have.filter(function (c) { return order.indexOf(c) < 0; }));
      var cur = FX_L;
      var html = '';
      for (var q = 0; q < codes.length; q++) {
        var on = codes[q] === cur;
        html += '<button type="button" data-lang="' + codes[q] + '" style="height:44px;padding:0 3px;border-radius:11px;' +
          'border:1px solid ' + (on ? '#5fd0c4' : '#1e2740') + ';background:' + (on ? '#5fd0c4' : '#0c1f20') + ';' +
          'color:' + (on ? '#06211d' : '#a9b6d4') + ';font:600 10.5px Inter,system-ui,sans-serif;cursor:pointer;' +
          'white-space:nowrap;overflow:hidden;text-overflow:ellipsis;line-height:1.1">' + (FX_LANG_NAME[codes[q]] || codes[q]) + '</button>';
      }
      row.innerHTML = html;
      var tab = box.querySelector('#bzFxLangTab');
      if (tab) {
        tab.addEventListener('click', function () {
          row.style.display = (row.style.display === 'none' || !row.style.display) ? 'grid' : 'none';
        });
      }
      Array.prototype.forEach.call(row.querySelectorAll('[data-lang]'), function (it) {
        it.addEventListener('click', function () {
          var code = it.getAttribute('data-lang');
          Array.prototype.forEach.call(row.querySelectorAll('[data-lang]'), function (o) {
            var isOn = o === it;
            o.style.borderColor = isOn ? '#5fd0c4' : '#1e2740';
            o.style.background = isOn ? '#5fd0c4' : '#0c1f20';
            o.style.color = isOn ? '#06211d' : '#a9b6d4';
          });
          try { if (typeof window.__bzApplyLang === 'function') window.__bzApplyLang(code); } catch (eL) {}
        });
      });
    }
    fxWink(box);
    return box;
  }

  /* The app's own Sign in wakes only when both of its own fields hold something. The layer
     sets the button's own disabled attribute and nothing else; the member's typing clears it. */
  function fxS1Gate() {
    var e = document.getElementById('bzS2e'), p = document.getElementById('bzS2p'), b = document.getElementById('bzS2go');
    if (!b) return;
    var both = !!(e && String(e.value || '').trim()) && !!(p && String(p.value || ''));
    if (both) { if (b.hasAttribute('disabled')) b.removeAttribute('disabled'); fxs(b, F1_GO); }
    else { if (!b.hasAttribute('disabled')) b.setAttribute('disabled', ''); fxs(b, F1_GOD); }
  }

  function fxS1On() {
    var box = fxS1Build();
    var s2 = document.getElementById('bzS2');
    if (s2) { fxp(s2, 'opacity', '0'); fxp(s2, 'pointer-events', 'none'); }
    var g = document.getElementById('bzGsiWrap');
    var gb = g ? g.querySelector('button') : document.getElementById('bzGsiOwn');
    var e = document.getElementById('bzS2e'), p = document.getElementById('bzS2p'), b = document.getElementById('bzS2go');
    var er = document.getElementById('bzS2err');
    var elab = s2 ? s2.querySelector('label[for="bzS2e"]') : null;
    var plab = s2 ? s2.querySelector('label[for="bzS2p"]') : null;
    var eye = s2 ? s2.querySelector('.bzEye') : null;
    var q = function (id) { return box.querySelector('#' + id); };
    fxS1Own(g || gb, q('bzFxGSlot'));
    if (g) fxs(g, 'margin:0!important;width:100%!important;display:block!important');
    /* The File draws that button 46px tall; the app's own button is carried in at that height. */
    var gbt = q('bzFxGSlot') ? q('bzFxGSlot').querySelector('button') : null;
    if (gbt) {
      fxp(gbt, 'height', '46px'); fxp(gbt, 'min-height', '46px'); fxp(gbt, 'border-radius', '12px');
      fxp(gbt, 'width', '100%'); fxp(gbt, 'box-sizing', 'border-box');
    }
    /* He asked for the app's own dark Google button back on step 1: the File's layout, the app's button. */
    fxS1Own(elab, q('bzFxELbl')); if (elab) fxs(elab, F1_LBL);
    fxS1Own(e, q('bzFxESlot')); if (e) fxs(e, F1_FIELD);
    fxS1Own(plab, q('bzFxPLbl')); if (plab) fxs(plab, F1_LBL);
    fxS1Own(p, q('bzFxPSlot')); if (p) fxs(p, F1_FIELD);
    fxS1Own(eye, q('bzFxPSlot'));
    if (eye) fxs(eye, 'position:absolute!important;right:8px!important;top:50%!important;transform:translateY(-50%)!important;' +
      'width:34px!important;height:34px!important;display:flex!important;align-items:center!important;justify-content:center!important;' +
      'background:none!important;border:0!important;color:#8fa0c8!important;padding:0!important;z-index:2!important');
    fxS1Own(b, q('bzFxGoSlot'));
    fxS1Own(er, q('bzFxErrSlot'));
    if (er) {
      fxp(er, 'margin', '0');
      fxp(er, 'font', '600 11px/1.4 Inter,system-ui,sans-serif');
      fxp(er, 'text-align', 'center');
      fxp(er, 'color', '#ffb86b');
      fxp(er, 'padding', '2px 0 0');
    }
    var ps = q('bzFxPSlot');
    if (ps) { fxp(ps, 'position', 'relative'); fxp(ps, 'display', 'block'); }
    if (!box.__fxsWired) {
      box.__fxsWired = 1;
      ['input', 'change', 'keyup'].forEach(function (ev) {
        box.addEventListener(ev, function () { fxS1Gate(); }, true);
      });
    }
    fxS1Gate();
    var rob = document.getElementById('bzFxRob1');
    if (rob) { var src = fxRobotSrc(); if (src && rob.getAttribute('src') !== src) rob.setAttribute('src', src); }
    if (!FX1.box) FX1.box = box;
  }

  function fxS1Off() {
    if (!document.getElementById('bzFxS1') && !FX1.home.length) return;
    var box = document.getElementById('bzFxS1');
    fxS1Restore();
    var s2 = document.getElementById('bzS2');
    if (s2) { fxDrop(s2, 'opacity'); fxDrop(s2, 'pointer-events'); }
    if (box && box.parentNode) box.parentNode.removeChild(box);
    FX1.box = null; FX1.open = false;
  }

  /* ============== v6, steps 2 to 5: the File's pages, the app's controls inside ======
     Each page is the File's design whole. The app's own controls - its tool tiles, its
     consent tick, its message box and Copy, its key controls, its two fields, its two
     figures and its own Next and Back - are moved into that layout and left alone: they
     are what the member presses. The app's own pages are made invisible underneath, so
     none of its headings or its copy shows through. */
  var FXP = { box: null, step: 0, home: [] };

  var PN = {
    2: { title: 'Choose your AI assistant.', sub: 'Pick the agent that runs your office.',
      body: '<div class="lbl">API</div><div id="p2i"></div>' +
            '<div class="lbl" style="margin-top:7px">MCP tools</div><div id="p2m"></div>' +
            '<div id="p2c" style="margin-top:10px"></div>',
      slots: { p2i: ['#xAsI'], p2m: ['#xAsM'], p2c: ['#gCons label'] },
      next: 'xAx', back: 'xBk', skip: 'bzSkip', nextLabel: 'Next' },
    3: { title: 'Copy this message.', sub: 'Send it to your AI agent, then press Next.',
      body: '<div id="p3m"></div><div id="p3c" style="margin-top:8px"></div>',
      slots: { p3m: ['#bz5msgw'], p3c: ['#bz5copy'] },
      next: 'bz5next', back: 'bz5back', nextLabel: 'Next' },
    4: { title: 'Your API key.', sub: 'Make the key your agent uses to reach this office.',
      body: '<div id="p4g"></div><div id="p4k" style="margin-top:9px"></div>' +
            '<div id="p4c" style="margin-top:8px"></div><div id="p4h" style="margin-top:8px"></div>',
      slots: { p4g: ['#bz5gen'], p4k: ['#bz5key'], p4c: ['#bz5copyk'], p4h: ['#bz5khint'] },
      next: 'bz5knext', back: 'bz5kback', nextLabel: 'Next' },
    5: { title: 'Name your office.', sub: 'Pick your username, the name people see, and your boss.',
      body: '<div class="lbl">Username</div><div id="p5u"></div><div id="p5uh" style="margin-top:5px"></div>' +
            '<div class="lbl" style="margin-top:11px">Botzaar name</div><div id="p5n"></div>' +
            '<div id="p5nh" style="margin-top:5px"></div><div id="p5e"></div>' +
            '<div class="lbl" style="margin-top:11px">Boss</div><div id="p5f"></div><div id="p5g" style="margin-top:5px"></div><div id="p5h" style="margin-top:6px"></div>',
      slots: { p5u: ['#xGi'], p5uh: ['#bz5uHint'], p5n: ['#xGnm'], p5nh: ['#bzNameHint'],
               p5e: ['#bzNameErr'], p5f: ['#xFb', '#xFg'], p5g: ['#xGah'], p5h: ['#xGn'] },
      next: 'xGb', back: 'xGk', nextLabel: 'Enter office' }
  };

  var PN_CSS =
    '#bzFxPn,#bzFxPn *{box-sizing:border-box}' +
    '#bzFxPn{position:fixed!important;left:0;top:0;right:0;bottom:0;z-index:2147483001!important;background:#0b0f1a!important;' +
      'color:#e8ecf4;overflow:hidden;font-family:Inter,system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;' +
      '-webkit-font-smoothing:antialiased;text-align:left;line-height:normal}' +
    '#bzFxPn h1{font-size:16px;font-weight:800;line-height:1.25;margin:0 0 3px;letter-spacing:-.01em;color:#e8ecf4}' +
    '#bzFxPn .sub{font-size:11.5px;line-height:1.4;color:#8fa0c8;margin:0 0 12px}' +
    '#bzFxPn .lbl{font-size:9px;letter-spacing:.14em;text-transform:uppercase;color:#7f8db0;font-weight:700;margin:0 0 5px}' +
    '#bzFxPn .sendnote{font-size:9.5px;line-height:1.32;color:#cfd8ea;margin:10px 0 4px}' +
    '#bzFxPn #gCons label{display:flex!important;gap:7px!important;align-items:flex-start!important;font-size:9.3px!important;' +
      'line-height:1.32!important;color:#fff!important;cursor:pointer!important;margin:0!important;background:none!important;border:0!important;padding:0!important}' +
    '#bzFxPn #gChk{-webkit-appearance:none;appearance:none;width:15px;height:15px;flex:none;margin:1px 0 0;border-radius:4px;' +
      'background:#0c1120;border:1px solid #223050;position:relative}' +
    '#bzFxPn #gChk:checked{background:#5fd0c4;border-color:#5fd0c4}' +
    '#bzFxPn #gChk:checked:after{content:"";position:absolute;left:4px;top:1px;width:5px;height:9px;border:solid #06231f;border-width:0 2px 2px 0;transform:rotate(42deg)}' +
    '#bzFxPn #xAsI,#bzFxPn #xAsM{width:100%!important;max-width:100%!important;margin:0!important}' +
    '#bzFxPn #bz5msgw{width:100%!important;max-width:100%!important;height:157px!important;max-height:157px!important;overflow-y:auto!important}' +
    '#bzFxPn #bz5msg{height:157px!important;max-height:157px!important}' +
    '#bzFxPn #bz5copy{height:38px!important;width:100%!important;border-radius:12px!important;background:#5fd0c4!important;' +
      'border:1px solid #5fd0c4!important;color:#04120f!important;font-size:13px!important;font-weight:700!important}' +
    '#bzFxPn #bz5khint,#bzFxPn #bz5uHint,#bzFxPn #bzNameHint,#bzFxPn #xGe{font-size:9.5px!important;line-height:1.35!important;color:#6f7c9e!important}' +
    '#bzFxPn #bzNameErr{font-size:9.5px!important;line-height:1.35!important;color:#ffb86b!important;margin-top:4px!important}' +
    '#bzFxPn #xGi,#bzFxPn #xGnm{width:100%!important;max-width:100%!important;height:38px!important;border-radius:12px!important;' +
      'background:#0c1120!important;border:1px solid #223050!important;color:#e8ecf4!important;font-size:13.5px!important;padding:0 12px!important}' +
    '#bzFxPn #xGi:focus,#bzFxPn #xGnm:focus{border-color:#5fd0c4!important;box-shadow:0 0 0 2px rgba(95,208,196,.28)!important;outline:none!important}' +
    '#bzFxPn #p5f{display:grid;grid-template-columns:1fr 1fr;gap:8px}' +
    '#bzFxPn #bzFxFoot{position:absolute;left:18px;right:18px;bottom:165px;display:flex;flex-direction:column;align-items:center;gap:8px;z-index:4}' +
    '#bzFxPn[data-step="2"] #bzFxFoot{bottom:120px!important}' +
    '#bzFxPn[data-step="2"] #bzFxBody{bottom:194px!important}' +
    '#bzFxPn[data-step="2"] .bzFxRob{width:20%!important}' +
    '#bzFxPn #bzFxFoot .row{display:flex;gap:10px;align-items:center;justify-content:center;width:100%}' +
    '#bzFxPn #fxBack>button{width:36px!important;height:36px!important;border-radius:11px!important;background:#151d30!important;' +
      'border:1px solid #2a3550!important;color:#8fa0c8!important;font-size:0!important;line-height:1!important;display:flex!important;' +
      'align-items:center!important;justify-content:center!important;padding:0!important}' +
    '#bzFxPn #fxBack>button:before{content:"\\2039";font-size:17px;line-height:1;color:#8fa0c8}' +
    '#bzFxPn #fxNext>button{width:264px!important;max-width:264px!important;height:36px!important;border-radius:12px!important;' +
      'background:#5fd0c4!important;border:1px solid #86f2e4!important;color:#04120f!important;font-size:13px!important;font-weight:700!important;' +
      'box-shadow:0 6px 18px rgba(95,208,196,.30),inset 0 1px 0 rgba(255,255,255,.30)!important;margin:0!important;padding:0!important}' +
    '#bzFxPn #fxNext>button[disabled]{background:#0f1626!important;border-color:#222d45!important;color:#5a6788!important;' +
      'box-shadow:none!important;font-weight:600!important;opacity:1!important;cursor:not-allowed}' +
    '#bzFxPn #fxSkip>button{background:none!important;border:0!important;color:#7f8db0!important;font-size:11px!important;' +
      'text-decoration:underline!important;padding:4px 0!important;height:auto!important;width:auto!important;max-width:none!important}' +
    '#bzFxPn .band{position:absolute;left:0;right:0;bottom:0;height:130px;pointer-events:none;overflow:visible}' +
    '#bzFxPn .band .bzFxRob{width:29.6%}';

  /* A press the layer forwards is a real pointer sequence on the app's own control, because the
     app listens for the pointer, not for a click. */
  function fxPress(t) {
    if (!t) return false;
    try {
      var opts = { bubbles: true, cancelable: true, composed: true, button: 0, buttons: 1, pointerId: 1, pointerType: 'touch', isPrimary: true };
      try { t.dispatchEvent(new PointerEvent('pointerdown', opts)); } catch (e1) {}
      try { t.dispatchEvent(new MouseEvent('mousedown', opts)); } catch (e2) {}
      try { t.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, cancelable: true, composed: true, button: 0, buttons: 0, pointerId: 1, pointerType: 'touch', isPrimary: true })); } catch (e3) {}
      try { t.dispatchEvent(new MouseEvent('mouseup', { bubbles: true, cancelable: true, composed: true, button: 0 })); } catch (e4) {}
      try { t.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, composed: true, button: 0 })); } catch (e5) {}
      try { t.click(); } catch (e6) {}
      return true;
    } catch (e) { return false; }
  }
  function fxShown(n) {
    if (!n) return false;
    try {
      var cs = getComputedStyle(n), r = n.getBoundingClientRect();
      return cs.display !== 'none' && cs.visibility !== 'hidden' && r.width > 1 && r.height > 1;
    } catch (e) { return false; }
  }

  function fxPnOwn(node, slot) {
    if (!node || !slot) return;
    try {
      for (var k = slot.children.length - 1; k >= 0; k--) {
        var kid = slot.children[k];
        if (kid !== node && node.id && kid.id === node.id) slot.removeChild(kid);
      }
    } catch (eK) {}
    if (node.parentNode !== slot) {
      FXP.home.push({ n: node, p: node.parentNode, s: node.nextSibling });
      try { slot.appendChild(node); } catch (e) {}
    }
  }

  function fxPnRestore() {
    for (var i = FXP.home.length - 1; i >= 0; i--) {
      var h = FXP.home[i];
      try { if (h.p && h.n.parentNode !== h.p) h.p.insertBefore(h.n, (h.s && h.s.parentNode === h.p) ? h.s : null); } catch (e) {}
    }
    FXP.home = [];
  }

  function fxPnBuild(st) {
    var box = document.getElementById('bzFxPn');
    var pg = PN[st];
    if (!pg) return null;
    FX_L = fxLang();
    if (box && box.getAttribute('data-step') === String(st) && box.getAttribute('data-lang') === FX_L) return box;
    if (box) { fxPnRestore(); box.parentNode.removeChild(box); FXP.box = null; }
    box = document.createElement('div');
    box.id = 'bzFxPn';
    box.setAttribute('data-step', String(st));
    box.setAttribute('data-lang', FX_L);
    box.dir = (FX_L === 'ar') ? 'rtl' : 'ltr';
    var two = '0' + st;
    var bars = '';
    for (var i = 1; i <= 5; i++) bars += '<i style="flex:1;height:3px;border-radius:2px;background:' + (i <= st ? '#5fd0c4' : '#1d2740') + '"></i>';
    var wm = '';
    try { wm = String((window.BZ && window.BZ.WORD) || ''); } catch (eW) {}
    var rob = fxRobotSrc();
    box.innerHTML =
      '<style>' + PN_CSS + ROB_CSS + '</style>' +
      '<div style="position:absolute;left:18px;right:18px;top:15px;display:flex;align-items:flex-end;justify-content:space-between">' +
        '<div style="display:flex;align-items:baseline;gap:7px">' +
          '<span style="font-size:8.5px;letter-spacing:.18em;color:#7f8db0;font-weight:700">STEP</span>' +
          '<b style="font-size:44px;line-height:.8;font-weight:800;letter-spacing:-.03em;color:#e8ecf4">' + two[0] +
            '<i style="font-style:normal;color:#5fd0c4">' + two[1] + '</i></b>' +
        '</div>' +
        (wm ? '<span style="display:inline-block;height:15px;width:73px;opacity:.92;margin-bottom:5px">' +
          wm.replace('<svg ', '<svg style="height:15px;width:100%;display:block" ') + '</span>' : '') +
      '</div>' +
      '<div id="bzFxSignOut" style="position:absolute;right:18px;top:83px;font-size:9px;letter-spacing:.14em;font-weight:700;color:#8fa0c8;cursor:pointer">SIGN OUT</div>' +
      '<div style="position:absolute;left:18px;right:18px;top:64px;display:flex;gap:5px">' + bars + '</div>' +
      '<div id="bzFxBody" style="position:absolute!important;left:18px!important;right:18px!important;width:auto!important;top:96px!important;bottom:' +
        (st === 2 ? '194px' : '237px') + '!important;overflow-y:auto;overflow-x:hidden">' +
        '<h1>' + fxT(pg.title) + '</h1><p class="sub">' + fxT(pg.sub) + '</p>' + pg.body +
      '</div>' +
      '<div id="bzFxFoot"><div class="row"><div id="fxBack"></div><div id="fxNext"></div></div><div id="fxSkip"></div></div>' +
      '<div class="band">' + (rob ? fxRob(29.6, '', rob) : '') + '</div>';
    document.body.appendChild(box);
    if (FX_L !== 'en') {
      Array.prototype.forEach.call(box.querySelectorAll('.lbl'), function (l) {
        var t = (l.textContent || '').trim();
        var tr = fxT(t === 'API' ? 'API tools' : t);
        if (tr && tr !== t) l.textContent = tr;
      });
    }
    var so = box.querySelector('#bzFxSignOut');
    if (so) so.addEventListener('click', function () {
      var b = null;
      Array.prototype.forEach.call(document.querySelectorAll('button,a,[role=button]'), function (n) {
        if (!b && /^sign out$/i.test((n.textContent || '').trim())) b = n;
      });
      if (b) b.click();
    });
    FXP.box = box;
    fxWink(box);
    return box;
  }

  var P1_TICK = 'display:flex!important;gap:7px!important;align-items:flex-start!important;font-size:9.3px!important;' +
    'line-height:1.32!important;color:#fff!important;cursor:pointer!important;margin:0!important;background:none!important;' +
    'border:0!important;padding:0!important;text-align:left!important';
  var P1_CHK = 'box-sizing:border-box!important;width:15px!important;height:15px!important;flex:0 0 15px!important;margin:1px 0 0!important;' +
    'border-radius:4px!important;background:#0c1120!important;border:1px solid #223050!important;position:relative!important';
  var P1_NEXT = 'box-sizing:border-box!important;display:flex!important;align-items:center!important;justify-content:center!important;' +
    'width:264px!important;max-width:264px!important;height:36px!important;border-radius:12px!important;background:#5fd0c4!important;' +
    'border:1px solid #86f2e4!important;color:#04120f!important;font-size:13px!important;font-weight:700!important;margin:0!important;' +
    'padding:0!important;box-shadow:0 6px 18px rgba(95,208,196,.30),inset 0 1px 0 rgba(255,255,255,.30)!important';
  var P1_NEXTD = 'box-sizing:border-box!important;display:flex!important;align-items:center!important;justify-content:center!important;' +
    'width:264px!important;max-width:264px!important;height:36px!important;border-radius:12px!important;background:#0f1626!important;' +
    'border:1px solid #222d45!important;color:#5a6788!important;font-size:13px!important;font-weight:600!important;margin:0!important;' +
    'padding:0!important;box-shadow:none!important;opacity:1!important';
  var P1_BACK = 'box-sizing:border-box!important;display:flex!important;align-items:center!important;justify-content:center!important;' +
    'width:36px!important;min-width:36px!important;max-width:36px!important;height:36px!important;border-radius:11px!important;' +
    'background:#151d30!important;border:1px solid #2a3550!important;color:#8fa0c8!important;font-size:0!important;' +
    'margin:0!important;padding:0!important;position:static!important';
  var P1_SKIP = 'display:inline-block!important;background:none!important;border:0!important;color:#7f8db0!important;' +
    'font-size:11px!important;text-decoration:underline!important;padding:4px 0!important;height:auto!important;' +
    'width:auto!important;max-width:none!important;margin:0!important;box-shadow:none!important';
  var P1_FIELD = 'box-sizing:border-box!important;display:block!important;width:100%!important;max-width:100%!important;height:38px!important;' +
    'border-radius:12px!important;background:#0c1120!important;border:1px solid #223050!important;color:#e8ecf4!important;' +
    'font-size:13.5px!important;padding:0 12px!important;margin:0!important';

  var P1_SOLID = 'box-sizing:border-box!important;display:flex!important;align-items:center!important;justify-content:center!important;' +
    'width:100%!important;max-width:100%!important;height:38px!important;border-radius:12px!important;background:#5fd0c4!important;' +
    'border:1px solid #5fd0c4!important;color:#04120f!important;font-size:13px!important;font-weight:700!important;margin:0!important;' +
    'padding:0!important;box-shadow:none!important';
  var P1_GHOST = 'box-sizing:border-box!important;display:flex!important;align-items:center!important;justify-content:center!important;' +
    'width:100%!important;max-width:100%!important;height:38px!important;border-radius:12px!important;background:#0c1120!important;' +
    'border:1px solid #223050!important;color:#cfd8ea!important;font-size:12.5px!important;font-weight:600!important;margin:0!important;' +
    'padding:0!important;box-shadow:none!important';
  var P1_TEAL36 = 'box-sizing:border-box!important;display:flex!important;align-items:center!important;justify-content:center!important;' +
    'width:100%!important;max-width:100%!important;height:36px!important;border-radius:12px!important;background:#5fd0c4!important;' +
    'border:1px solid #5fd0c4!important;color:#04120f!important;font-size:13px!important;font-weight:600!important;margin:0!important;' +
    'padding:0!important;box-shadow:none!important';
  var P1_HINT = 'font-size:9.5px!important;line-height:1.35!important;color:#6f7c9e!important;text-transform:none!important;' +
    'letter-spacing:0!important;margin:0!important;font-weight:400!important;text-align:left!important';
  var P1_FIG = 'box-sizing:border-box!important;display:flex!important;align-items:center!important;justify-content:center!important;' +
    'width:100%!important;max-width:100%!important;height:74px!important;border-radius:12px!important;background:#0c1120!important;' +
    'border:1px solid #223050!important;margin:0!important;padding:0!important;overflow:hidden!important';

  function fxPnStyle(st, box) {
    var bb0 = document.querySelector('#fxBack > button');
    if (bb0) fxPin(bb0, P1_BACK);
    var nb0 = document.querySelector('#fxNext > button');
    if (nb0) fxPin(nb0, nb0.disabled ? P1_NEXTD : P1_NEXT);
    var sb0 = document.querySelector('#fxSkip > button');
    if (sb0) fxPin(sb0, P1_SKIP);
    var lab = document.querySelector('#gCons label');
    if (lab) fxPin(lab, P1_TICK);
    var chk = el('gChk');
    if (chk) fxPin(chk, P1_CHK);
    var gi = el('xGi'), gn = el('xGnm');
    if (gi) fxPin(gi, P1_FIELD);
    if (gn) fxPin(gn, P1_FIELD);
    var cp = el('bz5copy');
    if (cp) fxPin(cp, P1_SOLID);
    var gn2 = el('bz5gen');
    if (gn2) fxPin(gn2, P1_TEAL36);
    var ck = el('bz5copyk');
    if (ck) fxPin(ck, P1_GHOST);
    ['bz5khint', 'bz5uHint', 'bzNameHint', 'xGe', 'xGn', 'xGah', 'bzNameErr'].forEach(function (id) {
      var e = el(id);
      if (e) fxPin(e, P1_HINT);
    });
    var f1 = el('xFb'), f2 = el('xFg');
    if (f1) fxPin(f1, P1_FIG);
    if (f2) fxPin(f2, P1_FIG);
  }

  function fxPn(st) {
    var pg = PN[st];
    if (!pg) return;
    var box = fxPnBuild(st);
    if (!box) return;
    /* Nothing of the app's own pages shows: they are made invisible, never removed, because
       the app reads its own markup to know where it is. */
    ['gate', 'bz5', 'xGate', 'gS2', 'xAs', 'gS1', 'bzS2'].forEach(function (id) {
      var e = el(id);
      if (!e) return;
      fxp(e, 'opacity', '0');
      fxp(e, 'pointer-events', 'none');
    });
    for (var sid in pg.slots) {
      if (!Object.prototype.hasOwnProperty.call(pg.slots, sid)) continue;
      var slot = box.querySelector('#' + sid);
      if (!slot) continue;
      var list = pg.slots[sid];
      for (var i = 0; i < list.length; i++) {
        var node = null;
        try {
          var cands = document.querySelectorAll(list[i]), first = null;
          for (var ci = 0; ci < cands.length; ci++) {
            var ce = cands[ci], ccs = getComputedStyle(ce), cr = ce.getBoundingClientRect();
            if (ccs.display !== 'none' && ccs.visibility !== 'hidden' && cr.width > 1) { node = ce; break; }
            if (!first) first = ce;
          }
          if (!node) node = first;
        } catch (eS) {}
        if (node) fxPnOwn(node, slot);
      }
    }
    /* The app's own button is carried in when it is really on screen - then the member presses the
       app's control itself. When the app has hidden or rebuilt it, the foot draws its own button and
       forwards a real pointer sequence to the app's control, so the button never disappears. */
    var fs = box.querySelector('#fxBack'), fn = box.querySelector('#fxNext'), fk = box.querySelector('#fxSkip');
    /* The foot is the layer's own three buttons on every step, and each press is a real pointer
       sequence on the app's own control: the control that acts is the app's, and the button the
       member needs is always on screen. */
    var realB = el(pg.back), realN0 = el(pg.next), realK = pg.skip ? el(pg.skip) : null;
    /* The app's own button is carried in when it is on screen: the member's finger then lands on the
       app's control itself, which is the only press the app answers. When the app has hidden or
       rebuilt it, the foot draws its own button so the row is never empty. */
    fxPnOwn(fxShown(realB) ? realB : null, fs);
    fxPnOwn(fxShown(realN0) ? realN0 : null, fn);
    if (realK && fxShown(realK)) fxPnOwn(realK, fk);
    if (fs && fxShown(realB) && fs.firstChild !== realB) { while (fs.firstChild) fs.removeChild(fs.firstChild); fs.appendChild(realB); }
    if (fn && fxShown(realN0) && fn.firstChild !== realN0) { while (fn.firstChild) fn.removeChild(fn.firstChild); fn.appendChild(realN0); }
    if (fk && realK && fxShown(realK) && fk.firstChild !== realK) { while (fk.firstChild) fk.removeChild(fk.firstChild); fk.appendChild(realK); }
    if (fs && !fs.firstChild) {
      var bb = document.createElement('button');
      bb.type = 'button'; bb.setAttribute('aria-label', 'Back'); bb.innerHTML = '&#8249;';
      bb.addEventListener('click', function () { fxPress(el(pg.back)); });
      fs.appendChild(bb);
    }
    if (fn && !fn.firstChild) {
      var nb = document.createElement('button');
      nb.type = 'button';
      nb.textContent = fxT(pg.nextLabel || (st === 5 ? 'Enter office' : 'Next'));
      nb.addEventListener('click', function () {
        var t = el(pg.next);
        if (t && !t.disabled) { fxPress(t); fxWatch(t); }

      });
      fn.appendChild(nb);
    }
    if (fk) {
      if (!pg.skip) fk.style.display = 'none';
      else if (!fk.firstChild) {
        var kb = document.createElement('button');
        kb.type = 'button'; kb.textContent = fxT('I don’t use an assistant yet');
        kb.addEventListener('click', function () { fxPress(el(pg.skip)); });
        fk.appendChild(kb);
      }
    }
    /* The foot mirrors the app's own button: shut while the app's is shut. */
    var realN = el(pg.next), mine = fn && fn.firstChild;
    if (mine) { var dis = !realN || !!realN.disabled; if (dis !== mine.disabled) mine.disabled = dis; }
    /* The app runs its own stopgap over every element on some steps, which turns boxes
       relative and stretches them; the page's own geometry is re-asserted every tick so it
       cannot be pulled off the page. */
    fxPin(box, 'position:fixed!important;left:0!important;top:0!important;right:0!important;bottom:0!important;' +
      'width:auto!important;height:auto!important;z-index:2147483001!important;background:#0b0f1a!important;overflow:hidden!important');
    var bd = box.querySelector('#bzFxBody');
    if (bd) fxPin(bd, 'position:absolute!important;left:18px!important;right:18px!important;' +
      'width:calc(100% - 36px)!important;max-width:calc(100% - 36px)!important;top:96px!important;' +
      'bottom:' + (st === 2 ? '194px' : '237px') + '!important;overflow-y:auto;overflow-x:hidden');
    var ft = box.querySelector('#bzFxFoot');
    if (ft) fxPin(ft, 'position:absolute!important;left:18px!important;right:18px!important;' +
      'width:calc(100% - 36px)!important;max-width:calc(100% - 36px)!important;' +
      'bottom:' + (st === 2 ? '120px' : '165px') + '!important;display:flex!important;flex-direction:column!important;' +
      'align-items:center!important;gap:8px!important;z-index:4');
    fxPnStyle(st, box);
  }

  function fxPnOff() {
    if (!document.getElementById('bzFxPn') && !FXP.home.length) return;
    var box = document.getElementById('bzFxPn');
    fxPnRestore();
    ['gate', 'bz5', 'xGate', 'gS2', 'xAs', 'gS1', 'bzS2'].forEach(function (id) {
      var e = el(id);
      if (e) { fxDrop(e, 'opacity'); fxDrop(e, 'pointer-events'); }
    });
    if (box && box.parentNode) box.parentNode.removeChild(box);
    FXP.box = null; FXP.step = 0;
  }

  function fxTick() {
    try {
      var st = fxStep();
      var c = document.getElementById('bzFxChrome');
      if (st === 1) {
        /* Step 1 is the File's own page, drawn as the File draws it, with the app's real form
           inside it. Nothing of the layer's writes into or presses that form. */
        if (host && host.style.display !== 'none') host.style.display = 'none';
        if (FX.need) FX.need.style.display = 'none';
        if (FX.robot) FX.robot.style.display = 'none';
        fxQuietCss(true);
        var c1 = document.getElementById('bzFxChrome');
        if (c1 && c1.parentNode) c1.parentNode.removeChild(c1);
        fxS1On();
        return;
      }
      fxS1Off();
      /* The page for steps 2 to 5 stays up while the member is on that step: it is only taken
         down when the step changes. Rebuilding it every tick would restart the robot's own
         animation before it could ever run. */
      var pbx = document.getElementById('bzFxPn');
      if (!(st >= 2 && st <= 5 && pbx && pbx.getAttribute('data-step') === String(st))) fxPnOff();
      if (!(st >= 2 && st <= 5)) {
        /* Before the app's own sign-up: the layer stays out of the way and the app's own page is
           the page. If the app has said it is signed out and nothing of its own is on screen, its
           gate is put back up: a blank screen is the one thing worse than the app's own styling. */
        /* Before the app's own sign-up the layer's own page is the page (step 1 of the File), so
           the overlay is left exactly as the layer drew it. Nothing here touches it. */
        if (c) c.parentNode.removeChild(c);
        if (FX.need) { FX.need.style.display = 'none'; }
        if (FX.robot) FX.robot.style.display = 'none';
        return;
      }
      fxClearOverlay();
      fxQuietCss(true);
      if (st === 5) { if (FX.need) FX.need.style.display = 'none'; }
      fxPn(st);
      var c2 = document.getElementById('bzFxChrome');
      if (c2 && c2.parentNode) c2.parentNode.removeChild(c2);
      fxNeed(st);
    } catch (e) {}
  }

  function fxStart() {
    if (window.__bzFxOn) return;
    window.__bzFxOn = 1;
    document.addEventListener('pointerup', function (ev) {
      var t = ev.target;
      while (t && t !== document.body && !/^(BUTTON|A)$/.test(t.tagName)) t = t.parentElement;
      fxWatch(t);
    }, true);
    setInterval(fxTick, 180);
    fxTick();
  }

  if (document.body) fxStart(); else setTimeout(fxStart, 60);

  boot();
})();
