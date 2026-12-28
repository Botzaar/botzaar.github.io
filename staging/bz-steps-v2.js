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
  var MARKS = {"xAs_chatgpt":"<svg viewBox=\"0 0 24 24\" fill=\"#10A37F\" aria-hidden=\"true\"><path d=\"M22.2819 9.8211a5.9847 5.9847 0 0 0-.5157-4.9108 6.0462 6.0462 0 0 0-6.5098-2.9A6.0651 6.0651 0 0 0 4.9807 4.1818a5.9847 5.9847 0 0 0-3.9977 2.9 6.0462 6.0462 0 0 0 .7427 7.0966 5.98 5.98 0 0 0 .511 4.9107 6.051 6.051 0 0 0 6.5146 2.9001A5.9847 5.9847 0 0 0 13.2599 24a6.0557 6.0557 0 0 0 5.7718-4.2058 5.9894 5.9894 0 0 0 3.9977-2.9001 6.0557 6.0557 0 0 0-.7475-7.0729zm-9.022 12.6081a4.4755 4.4755 0 0 1-2.8764-1.0408l.1419-.0804 4.7783-2.7582a.7948.7948 0 0 0 .3927-.6813v-6.7369l2.02 1.1686a.071.071 0 0 1 .038.052v5.5826a4.504 4.504 0 0 1-4.4945 4.4944zm-9.6607-4.1254a4.4708 4.4708 0 0 1-.5346-3.0137l.142.0852 4.783 2.7582a.7712.7712 0 0 0 .7806 0l5.8428-3.3685v2.3324a.0804.0804 0 0 1-.0332.0615L9.74 19.9502a4.4992 4.4992 0 0 1-6.1408-1.6464zM2.3408 7.8956a4.485 4.485 0 0 1 2.3655-1.9728V11.6a.7664.7664 0 0 0 .3879.6765l5.8144 3.3543-2.0201 1.1685a.0757.0757 0 0 1-.071 0l-4.8303-2.7865A4.504 4.504 0 0 1 2.3408 7.872zm16.5963 3.8558L13.1038 8.364 15.1192 7.2a.0757.0757 0 0 1 .071 0l4.8303 2.7913a4.4944 4.4944 0 0 1-.6765 8.1042v-5.6772a.79.79 0 0 0-.407-.667zm2.0107-3.0231l-.142-.0852-4.7735-2.7818a.7759.7759 0 0 0-.7854 0L9.409 9.2297V6.8974a.0662.0662 0 0 1 .0284-.0615l4.8303-2.7866a4.4992 4.4992 0 0 1 6.6802 4.66zM8.3065 12.863l-2.02-1.1638a.0804.0804 0 0 1-.038-.0567V6.0742a4.4992 4.4992 0 0 1 7.3757-3.4537l-.142.0805L8.704 5.459a.7948.7948 0 0 0-.3927.6813zm1.0976-2.3654l2.602-1.4998 2.6069 1.4998v2.9994l-2.5974 1.4997-2.6067-1.4997Z\"></path></svg>","xAs_claude_code":"<svg viewBox=\"0 0 24 24\" fill=\"#D97757\" aria-hidden=\"true\"><path d=\"m4.7144 15.9555 4.7174-2.6471.079-.2307-.079-.1275h-.2307l-.7893-.0486-2.6956-.0729-2.3375-.0971-2.2646-.1214-.5707-.1215-.5343-.7042.0546-.3522.4797-.3218.686.0608 1.5179.1032 2.2767.1578 1.6514.0972 2.4468.255h.3886l.0546-.1579-.1336-.0971-.1032-.0972L6.973 9.8356l-2.55-1.6879-1.3356-.9714-.7225-.4918-.3643-.4614-.1578-1.0078.6557-.7225.8803.0607.2246.0607.8925.686 1.9064 1.4754 2.4893 1.8336.3643.3035.1457-.1032.0182-.0728-.164-.2733-1.3539-2.4467-1.445-2.4893-.6435-1.032-.17-.6194c-.0607-.255-.1032-.4674-.1032-.7285L6.287.1335 6.6997 0l.9957.1336.419.3642.6192 1.4147 1.0018 2.2282 1.5543 3.0296.4553.8985.2429.8318.091.255h.1579v-.1457l.1275-1.706.2368-2.0947.2307-2.6957.0789-.7589.3764-.9107.7468-.4918.5828.2793.4797.686-.0668.4433-.2853 1.8517-.5586 2.9021-.3643 1.9429h.2125l.2429-.2429.9835-1.3053 1.6514-2.0643.7286-.8196.85-.9046.5464-.4311h1.0321l.759 1.1293-.34 1.1657-1.0625 1.3478-.8804 1.1414-1.2628 1.7-.7893 1.36.0729.1093.1882-.0183 2.8535-.607 1.5421-.2794 1.8396-.3157.8318.3886.091.3946-.3278.8075-1.967.4857-2.3072.4614-3.4364.8136-.0425.0304.0486.0607 1.5482.1457.6618.0364h1.621l3.0175.2247.7892.522.4736.6376-.079.4857-1.2142.6193-1.6393-.3886-3.825-.9107-1.3113-.3279h-.1822v.1093l1.0929 1.0686 2.0035 1.8092 2.5075 2.3314.1275.5768-.3218.4554-.34-.0486-2.2039-1.6575-.85-.7468-1.9246-1.621h-.1275v.17l.4432.6496 2.3436 3.5214.1214 1.0807-.17.3521-.6071.2125-.6679-.1214-1.3721-1.9246L14.38 17.959l-1.1414-1.9428-.1397.079-.674 7.2552-.3156.3703-.7286.2793-.6071-.4614-.3218-.7468.3218-1.4753.3886-1.9246.3157-1.53.2853-1.9004.17-.6314-.0121-.0425-.1397.0182-1.4328 1.9672-2.1796 2.9446-1.7243 1.8456-.4128.164-.7164-.3704.0667-.6618.4008-.5889 2.386-3.0357 1.4389-1.882.929-1.0868-.0062-.1579h-.0546l-6.3385 4.1164-1.1293.1457-.4857-.4554.0608-.7467.2307-.2429 1.9064-1.3114Z\"></path></svg>","xAs_codex":"<svg viewBox=\"0 0 24 24\" fill=\"#10A37F\" aria-hidden=\"true\"><path d=\"M22.2819 9.8211a5.9847 5.9847 0 0 0-.5157-4.9108 6.0462 6.0462 0 0 0-6.5098-2.9A6.0651 6.0651 0 0 0 4.9807 4.1818a5.9847 5.9847 0 0 0-3.9977 2.9 6.0462 6.0462 0 0 0 .7427 7.0966 5.98 5.98 0 0 0 .511 4.9107 6.051 6.051 0 0 0 6.5146 2.9001A5.9847 5.9847 0 0 0 13.2599 24a6.0557 6.0557 0 0 0 5.7718-4.2058 5.9894 5.9894 0 0 0 3.9977-2.9001 6.0557 6.0557 0 0 0-.7475-7.0729z\"></path></svg>","xAs_cursor":"<svg viewBox=\"0 0 24 24\" fill=\"#FFFFFF\" aria-hidden=\"true\"><path d=\"M11.503.131 1.891 5.678a.84.84 0 0 0-.42.726v11.188c0 .3.162.575.42.724l9.609 5.55a1 1 0 0 0 .998 0l9.61-5.55a.84.84 0 0 0 .42-.724V6.404a.84.84 0 0 0-.42-.726L12.497.131a1.01 1.01 0 0 0-.996 0M2.657 6.338h18.55c.263 0 .43.287.297.515L12.23 22.918c-.062.107-.229.064-.229-.06V12.335a.59.59 0 0 0-.295-.51l-9.11-5.257c-.109-.063-.064-.23.061-.23\"></path></svg>","xAs_gemini_cli":"<svg viewBox=\"0 0 24 24\" fill=\"#8E75B2\" aria-hidden=\"true\"><path d=\"M11.04 19.32Q12 21.51 12 24q0-2.49.93-4.68.96-2.19 2.58-3.81t3.81-2.55Q21.51 12 24 12q-2.49 0-4.68-.93a12.3 12.3 0 0 1-3.81-2.58 12.3 12.3 0 0 1-2.58-3.81Q12 2.49 12 0q0 2.49-.96 4.68-.93 2.19-2.55 3.81a12.3 12.3 0 0 1-3.81 2.58Q2.49 12 0 12q2.49 0 4.68.96 2.19.93 3.81 2.55t2.55 3.81\"></path></svg>","xAs_instinct":"<img alt=\"\" src=\"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADQAAAA0CAIAAABKGoy8AAAFVklEQVR42u1ZX1CUVRQ/997FBXSxZfmzLAJrLMRowwOykUiBiNg2xfqilFlJM47gUzQjTA/VZE7POak9WaAJC/qWsNBkLimpYII4ARGBpbLs8uEGjcDu9+f2cPMbRmvM724sD52nb/a7s/d3zzn3/H7nfIhSCsvVMCxjW9bgdOH6IzU9EELLyHOUUlmW0X0DAFmWwwIOhetCBIPBmZkZQojJZAIARVEwxmE4t2ZTFEWWZUEQamvfzn16faIp3pKSXLSp0O12M3dSPuMFRyndXFLMzmlOSoyNXsGeDx/+hB+fdnBs45YW14qoqLXW9MaGBkEQ+vv6Pjt21JqRHhOtn/T51AMsNTi269ayUoKxx+NZ/Kq+rg4AWlwuSqkoipq30J6ziqIAQGrqmuhofVHRc4tfXblyGSE0NzcXsQshSRKl9OvOTgB44/XdIyMjvwcCo6M/76+pJhitjIkeGLjOmXZhuBCtrS1pqRYAWG1Yhe8X4Pq6A/wXgrfOUUoRQvPz867m5r7+a8NDw4ToKisr91RVKYqiluWIFWFZlgkhANDdfdFoNK5btx7CyImcxpLvg/ffA4CMtDXT09OiKPJXYN6cU7Oqy+MxrjbErYrFCDU3nVIUhSGOPEN4vd70Nakm42qLOQkAyraUhoW7uOocSwlFUd6tr5vwevV6PaW0tcV167dfOzs6MMZh0CYcAZUopV1dHgBwVrz0Tm0tAPh8vs6Oji2lm0VR5I8s5jgVAMD09N3kpMSPDn0cb4o3rFyJECrfts3hcDQ1nSKE8DqP55LOz8/XVO/znP+WUnrs6JEn12aw3xcWFhzbyvv7+zmTD/PUtjNnTmdmZhaXbKaU5uTkWDOsAIAx1uv1Bw8dOnmikfHvksp0SikhpO/atfa2tj1VbzEmMJkS/H5/IBBACEmSlJ9vt9lsDQ1fYIw1KwCsja+CC8GdO3dMer1MlAPAE0ZjMLjg8/mY8yRJqq7Zf/nSpba2s3/MzrLg/ufgWI63traM/jKW/4ydVRMASElJMRgMN8fHVdfKslxWttXv898NBCYmJhB6bKp8bHCsbcm35ycmJuTlbWC8TikFBAvBkNvdrq4khGwtL7dYUmRZMpvNWrpGzcRwc3x8ampK1bpHj3wKANaMdEEQONW5alqaahagDKtV9ZAsy81NTTpCJDEUCoUebra1CSeNHT9CiF1S9VkURaDyyxXOuLi4B1ZGoOPHGKs5Pj4+hgne9dpuh+PF+roDwWDwL1kRWT3HasSF77rMyQnu9nZJkpITEz4/fpyz7wqDKlGt3e1OTjLn5eURQnZUVvb09oRnosOv5yYnJ3OeyjrR2Mh+/L67256/gd9tYfOczZb1gsPB4G4sLMzNzf3h6lW1t43MCIyl/NDgYEFBgclkUmvbK6/uGhn5iS2JGDiG5uLFC1arlTEHIQQhVFBQkJWdDQAI4YiB0+l0CCGdTle6pUxlNlmWDQbD8PDw0OCgBj4NG7hQKDQtCGlp6RaLhakVNdxRuqienh7OtNMuNgGg7exXxcXPj42NLQbBuny73e5yNUuSxDPf5PJcb2/vj4NDt2/feoA5KKVZ2dmSLN24McDILQLgbt+5gxCWJOnhi4IQclZs95w/v3jQvqTgYmNiCEFOp/NhWQAADofj3DfnGFBt+DSCY/vNzs4Ubny2wrmdSd8HIptpswnC1JcnT2CMtUVWOzhWSvbu3ceq3d/OPYtLSt7cUzUwcJ0QogUfD6v6/f579+790wJFUQRBKNq06eDBD9Vh1JIOD/+Nzc3NxcbGLvXw8JESfHFljuTnpUe2usv0k6Zm5/3/MVir/Qlf4kVCBCNWPAAAAABJRU5ErkJggg==\">","xAs_muse":"<svg fill=\"currentColor\" viewBox=\"0 0 24 24\" xmlns=\"http://www.w3.org/2000/svg\"><title>Muse</title><path d=\"M5.91 3.869C6.777 3.869 7.396 4.546 7.396 5.607 7.396 6.669 7.225 7.626 6.941 9.659 6.738 11.084 6.389 13.258 6.243 14.162 6.523 13.628 7.178 12.378 7.294 12.144 8.666 9.375 10.096 6.901 10.508 6.246 11.054 5.372 11.535 5.021 12.278 5.021 12.664 5.022 13.124 5.217 13.352 5.477 13.66 5.829 13.725 6.398 13.714 7.019 13.698 7.97 13.574 9.486 13.405 11.177 13.33 11.929 13.185 13.466 13.087 14.496 13.965 12.925 15.591 10.035 16.246 9.025 16.817 8.146 17.392 7.579 18.164 7.579 18.83 7.579 19.651 8.05 19.603 9.302 19.531 11.149 19.264 15.174 19.143 16.979 19.96 15.79 21.033 14.029 21.436 13.367 21.842 12.698 22.26 12.157 22.894 12.139 23.544 12.12 23.979 12.562 23.999 13.244 24.019 13.927 23.612 14.694 23.072 15.565 22.486 16.511 21.831 17.523 21.033 18.468 20.236 19.413 19.502 20.131 18.384 20.131 17.382 20.131 16.677 19.465 16.628 18.246 16.602 17.607 16.723 16.234 16.814 15.16 16.92 13.917 17.048 12.717 17.137 11.923 16.256 13.535 14.402 16.912 13.568 18.23 12.752 19.52 12.355 19.974 11.493 19.975 10.631 19.975 10.253 19.354 10.241 18.42 10.227 17.407 10.988 11.324 11.246 9.297 10.828 10.191 9.801 12.385 9.157 13.69 8.534 14.953 7.489 17.135 6.73 18.393 6.184 19.298 5.57 19.975 4.66 19.975 3.75 19.975 3.236 19.363 3.236 18.379 3.236 17.395 3.521 15.756 3.827 13.723 3.98 12.739 4.155 11.667 4.352 10.53 4.496 9.708 4.746 8.26 4.9 7.371 4.2 8.461 2.941 10.423 2.558 11.014 2.131 11.671 1.749 12.15 1.115 12.15 0.416 12.15 0 11.605 0 10.971 0 10.337 0.322 9.848 0.846 8.988 1.518 7.883 2.726 6.377 3.388 5.586 4.168 4.654 4.947 3.869 5.91 3.869Z\"></path></svg>","xAs_vscode":"<svg viewBox=\"0 0 24 24\" fill=\"#FFFFFF\" aria-hidden=\"true\"><path d=\"M23.922 16.997C23.061 18.492 18.063 22.02 12 22.02 5.937 22.02.939 18.492.078 16.997A.641.641 0 0 1 0 16.741v-2.869a.883.883 0 0 1 .053-.22c.372-.935 1.347-2.292 2.605-2.656.167-.429.414-1.055.644-1.517a10.098 10.098 0 0 1-.052-1.086c0-1.331.282-2.499 1.132-3.368.397-.406.89-.717 1.474-.952C7.255 2.937 9.248 1.98 11.978 1.98c2.731 0 4.767.957 6.166 2.093.584.235 1.077.546 1.474.952.85.869 1.132 2.037 1.132 3.368 0 .368-.014.733-.052 1.086.23.462.477 1.088.644 1.517 1.258.364 2.233 1.721 2.605 2.656a.841.841 0 0 1 .053.22v2.869a.641.641 0 0 1-.078.256Zm-11.75-5.992h-.344a4.359 4.359 0 0 1-.355.508c-.77.947-1.918 1.492-3.508 1.492-1.725 0-2.989-.359-3.782-1.259a2.137 2.137 0 0 1-.085-.104L4 11.746v6.585c1.435.779 4.514 2.179 8 2.179 3.486 0 6.565-1.4 8-2.179v-6.585l-.098-.104s-.033.045-.085.104c-.793.9-2.057 1.259-3.782 1.259-1.59 0-2.738-.545-3.508-1.492a4.359 4.359 0 0 1-.355-.508Zm2.328 3.25c.549 0 1 .451 1 1v2c0 .549-.451 1-1 1-.549 0-1-.451-1-1v-2c0-.549.451-1 1-1Zm-5 0c.549 0 1 .451 1 1v2c0 .549-.451 1-1 1-.549 0-1-.451-1-1v-2c0-.549.451-1 1-1Zm3.313-6.185c.136 1.057.403 1.913.878 2.497.442.544 1.134.938 2.344.938 1.573 0 2.292-.337 2.657-.751.384-.435.558-1.15.558-2.361 0-1.14-.243-1.847-.705-2.319-.477-.488-1.319-.862-2.824-1.025-1.487-.161-2.192.138-2.533.529-.269.307-.437.808-.438 1.578v.021c0 .265.021.562.063.893Zm-1.626 0c.042-.331.063-.628.063-.894v-.02c-.001-.77-.169-1.271-.438-1.578-.341-.391-1.046-.69-2.533-.529-1.505.163-2.347.537-2.824 1.025-.462.472-.705 1.179-.705 2.319 0 1.211.175 1.926.558 2.361.365.414 1.084.751 2.657.751 1.21 0 1.902-.394 2.344-.938.475-.584.742-1.44.878-2.497Z\"></path></svg>","xAs_windsurf":"<svg viewBox=\"0 0 24 24\" fill=\"#FFFFFF\" aria-hidden=\"true\"><path d=\"M23.55 5.067c-1.2038-.002-2.1806.973-2.1806 2.1765v4.8676c0 .972-.8035 1.7594-1.7597 1.7594-.568 0-1.1352-.286-1.4718-.7659l-4.9713-7.1003c-.4125-.5896-1.0837-.941-1.8103-.941-1.1334 0-2.1533.9635-2.1533 2.153v4.8957c0 .972-.7969 1.7594-1.7596 1.7594-.57 0-1.1363-.286-1.4728-.7658L.4076 5.1598C.2822 4.9798 0 5.0688 0 5.2882v4.2452c0 .2147.0656.4228.1884.599l5.4748 7.8183c.3234.462.8006.8052 1.3509.9298 1.3771.313 2.6446-.747 2.6446-2.0977v-4.893c0-.972.7875-1.7593 1.7596-1.7593h.003a1.798 1.798 0 0 1 1.4718.7658l4.9723 7.0994c.4135.5905 1.05.941 1.8093.941 1.1587 0 2.1515-.9645 2.1515-2.153v-4.8948c0-.972.7875-1.7594 1.7596-1.7594h.194a.22.22 0 0 0 .2204-.2202v-4.622a.22.22 0 0 0-.2203-.2203Z\"></path></svg>","xAs_zed":"<svg viewBox=\"0 0 24 24\" fill=\"#084CCF\" aria-hidden=\"true\"><path d=\"M2.25 1.5a.75.75 0 0 0-.75.75v16.5H0V2.25A2.25 2.25 0 0 1 2.25 0h20.095c1.002 0 1.504 1.212.795 1.92L10.764 14.298h3.486V12.75h1.5v1.922a1.125 1.125 0 0 1-1.125 1.125H9.264l-2.578 2.578h11.689V9h1.5v9.375a1.5 1.5 0 0 1-1.5 1.5H5.185L2.562 22.5H21.75a.75.75 0 0 0 .75-.75V5.25H24v16.5A2.25 2.25 0 0 1 21.75 24H1.655C.653 24 .151 22.788.86 22.08L13.19 9.75H9.75v1.5h-1.5V9.375A1.125 1.125 0 0 1 9.375 8.25h5.314l2.625-2.625H5.625V15h-1.5V5.625a1.5 1.5 0 0 1 1.5-1.5h13.19L21.438 1.5z\"></path></svg>"};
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
'.mk.inv svg{filter:invert(1) brightness(1.7)}'+
    '[data-tool="cursor"] svg,[data-tool="vscode"] svg,[data-tool="windsurf"] svg{filter:none!important;fill:#ffffff!important}',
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
    /* 2121: no Back on step 2 - it is the first page after signing in, so there is nothing behind it.
       The arrow is out of the flow (absolute, left 18px), so taking it away moves nothing else. */
    var foot = step === 1 ? '' :
      '<div class="foot">' +
        '<div class="row">' +
          (step === 2 ? '' : '<button type="button" class="back2" data-nav="back" aria-label="Back">&#8249;</button>') +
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

  A.setAssets({ robot: "data:image/png;base64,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", bot: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAALQAAAC0CAYAAAA9zQYyAAACjUlEQVR4nO3dsVHEMBBAUZu5kIAGaItuiOiGtmiAgPyIYUh0g7D1ea8ARsGfDbSHtW/bdt0g4u7oA8BvEjQpgiZF0KQImhRBkyJoUgRNiqBJETQpgiZF0KQImhRBkyJoUgRNiqBJETQpgiZF0KQImhRBkyJoUi5HH+Bsrtc5nynZ933K3+UrE5oUQZMiaFIETYqgSXHL8c3IbcSsGxFuZ0KTImhSBE2KoEkRNCmCJkXQpAiaFEGTImhS9m3Rhzetneda9R8STGhSBE2KoEkRNCmCJkXQpAiaFEGTImhSBE3KqVbf1tlrOtOa3IQmRdCkCJoUQZMiaFIETYqgSRE0KYImZdnvQ98/PB59hLSP97ejj3ATE5oUQZMiaFIETYqgSRE0KYImRdCkCJoUQZOy7Op7xOvznDXu08uc9ftq5z0TE5oUQZMiaFIETYqgSRE0KYImRdCkCJoUQZMiaFIETYqgSRE0KYImRdCkCJoUQZMiaFIETYqgSVn2aWQfPJ9r5IPnnkaGSQRNiqBJETQpgiZl2VsOzsMtB0wiaFIETYqgSRE0KYImRdCkCJoUQZMiaFJOtfoeYU0+15nW2SNMaFIETYqgSRE0KYImRdCkCJoUQZMiaFIETcrl6AP8hZE17shKfdZ6eNYZ/sPPBUxoUgRNiqBJETQpgiZF0KQImhRBkyJoUgRNyr9YfZ9hnT3COvt2JjQpgiZF0KQImhRBkyJoUgRNiqBJETQpgiZF0KQImhRBkyJoUgRNiqBJETQpgiZF0KQImhRBk7LsW9/wExOaFEGTImhSBE2KoEkRNCmCJkXQpAiaFEGTImhSBE2KoEkRNCmCJkXQpAiaFEGTImhSBE2KoEkRNCmCJuUT/VA4ZwN55OEAAAAASUVORK5CYII=", boy: "data:image/png;base64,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", girl: "data:image/png;base64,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" });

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
    /* 2131: only a boss chosen on this step counts. A leftover __bzAv or S.boss from an earlier
       session turned the button ready with no card selected, which is what he hit: the sheet looked
       complete and Enter office was lit while nothing was picked. */
    ['xFb', 'xFg'].forEach(function (id) {
      var e = el(id);
      if (e && /(^|\s)(sel|on|pick|act)(\s|$)/.test(String(e.className || ''))) av = true;
    });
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

    var gb = q('[data-gbtn]');
    if (gb) gb.addEventListener('click', function () { APP.signIn(); });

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
      /* 2117: an error line is words or nothing at all - never a blank line and never dots alone. */
      var _em = String(msg == null ? '' : msg).replace(/[\u2026.\s]+$/, '');
      var ms = e.querySelector('.ms'); if (ms && _em) ms.textContent = _em;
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
          var m2 = e.querySelector('.ms'); if (m2) m2.textContent = 'Trying again';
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
      /* 2117: the error is over; the line keeps its words instead of going blank. */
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
          '<b class="bzNum" data-d0="' + two[0] + '" data-d1="' + two[1] + '" style="font-size:44px;line-height:.8;font-weight:800;letter-spacing:-.03em;color:#e8ecf4;direction:ltr;unicode-bidi:isolate"></b>' +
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
            if (!cand && /^(sign out|تسجيل الخروج)$/i.test(t)) cand = b;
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

  /* The app's own published functions. The layer asks these instead of reading or pressing the
     app's nodes: every answer comes from the app's own state or its sign-in service, so no page
     of the layer depends on the old markup still being there. */
  function apiFn(name) {
    try {
      var a = window.__bzApi;
      if (a && typeof a[name] === 'function') return a[name];
    } catch (e) {}
    return null;
  }
  function apiCall(name, a, b) {
    try { var f = apiFn(name); if (f) return f.call(window.__bzApi, a, b); } catch (e) {}
    return undefined;
  }
  /* The app's own words for a refused sign-in, copied from the app so both screens say the same
     thing. Used only when the app's own error line has nothing for this press. */
  function fxAuthWords(e) {
    var c = String((e && (e.code || e.message)) || e || '');
    if (/unauthorized-domain/.test(c)) return 'Google sign-in is not allowed from this web address yet. Use email and password here, or try again in a few minutes.';
    if (/popup-blocked/.test(c)) return 'Your browser blocked the Google window. Allow pop-ups for this page, then try again.';
    if (/operation-not-allowed/.test(c)) return 'This way of signing in is switched off for Botzaar right now.';
    if (/email-already-in-use/.test(c)) return 'That email already has a Botzaar account, but that password is not right for it. Check the password, or use Sign in with Google.';
    if (/wrong-password/.test(c)) return 'That password is not right for this email.';
    if (/user-not-found/.test(c)) return 'No Botzaar account uses that email.';
    if (/invalid-credential|invalid-login-credentials/.test(c)) return 'That email and password do not match an account.';
    if (/invalid-email/.test(c)) return 'That email address is not written correctly.';
    if (/weak-password/.test(c)) return 'The password is too short. It needs at least 6 characters.';
    if (/user-disabled/.test(c)) return 'This account is switched off.';
    if (/too-many-requests/.test(c)) return 'Too many tries. Wait a minute, then try again.';
    if (/network-request-failed|network/.test(c)) return 'The connection dropped. Check your connection and try again.';
    if (/popup-closed-by-user|cancelled-popup-request/.test(c)) return 'The Google window closed before it finished. Try again.';
    if (/account-exists-with-different-credential/.test(c)) return 'That email already signs in another way. Use the method you used before.';
    if (/requires-recent-login/.test(c)) return 'Sign in again, then try once more.';
    if (/internal-error/.test(c)) return 'Google sign-in failed inside the browser. Try again, or use email and password.';
    return 'Sign-in failed. The service returned: ' + (c.replace(/^Firebase: /, '') || 'unknown') + '.';
  }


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
  /* The session, from the app's own answer, in three states: true, false, and null while the
     app's sign-in service has not spoken yet. Page 1 stands on this one fact and on nothing else:
     no step, no body class, no tap on the profile can put it on screen while a session is alive. */
  function fxSession() {
    var h = apiFn('hasSession');
    if (h) {
      try {
        var v = h.call(window.__bzApi);
        if (v === true) return true;
        if (v === false) {
          /* The app answers false until its sign-in service has answered, so an unanswered boot is
             not the same thing as a signed-out member. */
          try { if (typeof window.__bzSession !== 'boolean' && !fxAuthKnown()) return null; } catch (e0) {}
          return false;
        }
      } catch (e1) {}
    }
    var u = fxSessionUser();
    if (u === undefined) return null;
    return (u === null) ? false : true;
  }

  /* 2145: once the member has pressed Enter office in this document, the layer never draws a sign-up
     step again. The app's own number moves back to the key page while its account read runs, and this
     pass obeyed it - the step-4 panel flashing over a live office. The latch is the press and nothing
     else: FX_OFFICE_PRESS is set by that button, so it cannot fire on a member who has not pressed
     (the app paints #dash behind a signed-in account that is still on the steps, which is what a
     paint-based latch mistook for the office in 2143). It is dropped on a sign-out, and on the
     loader's own give-up path, which is the one way the panel comes back. */
  var FX_OFFICE_PRESS = 0;
  function fxStep() {
    /* Where the member is, from the app's own answer when it publishes one: no node is read to
       work it out. Signed out is page 1, and that comes from the session, not from a card. */
    var sess = fxSession();
    if (sess === false) {
      FX_OFFICE_PRESS = 0;
      /* 2145: a signed-out screen carries no loading page. The head guard raises the robot whenever
         sessionStorage bzOfficeHold is set, and a hold left behind by a press is what oscillates over
         page 1 after a sign-out or an account deletion. It goes with the session. */
      try { sessionStorage.removeItem('bzOfficeHold'); sessionStorage.removeItem('bzLdTry'); } catch (eOH5) {}
      return 1;
    }
    if (FX_OFFICE_PRESS) return 7;
    var st = 0;
    try { if (window.__bzApi && typeof window.__bzApi.step === 'function') st = Number(window.__bzApi.step()) || 0; } catch (eA) {}
    if (!st) st = appStep();
    if (st >= 2) return st;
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

  var FX_LANG_EN = { en: 'English', ar: 'Arabic', it: 'Italian', fr: 'French', zh: 'Chinese',
    ko: 'Korean', hi: 'Hindi', ru: 'Russian', pt: 'Portuguese', es: 'Spanish' };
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
          '<b class="bzNum" data-d0="' + two[0] + '" data-d1="' + two[1] + '" style="font-size:44px;line-height:.8;font-weight:800;letter-spacing:-.03em;color:#e8ecf4;direction:ltr;unicode-bidi:isolate"></b>' +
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
    /* 2150: the app's own sign-out control reads "Sign out" in English and تسجيل الخروج in Arabic, and all three of these
       proxies only ever matched the English words. On an Arabic page they found nothing, so the tap did
       nothing at all - the dead sign-out. Both labels are matched now, in all three places. */
    var so = document.getElementById('bzFxSignOut');
    if (so) {
      so.addEventListener('click', function () {
        var b = null;
        Array.prototype.forEach.call(document.querySelectorAll('button,a,[role=button]'), function (n) {
          if (!b && /^(sign out|تسجيل الخروج)$/i.test((n.textContent || '').trim())) b = n;
        });
        if (b) b.click();
        /* Signing out puts the member back on page 1, and page 1 carries the app's own Google
           control. The app does not always rebuild that control in the page it is already on:
           after a sign-out from a step its sign-in page comes back with no Google button and its
           spacing collapsed. So the sign-out ends the way a fresh visit begins - the page is
           loaded again, and page 1 is the page 1 a fresh visit gets, whole. */
        /* The app's own sign-out lands on a real page 1 now, so the layer does not reload the
           page behind it: a reload here was the empty moment, not the cure. */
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

  /* What the app is still waiting for on this step, in the app's own terms. Every answer here is
     the app's own state, asked for through its published functions. */
  function fxMissing(st) {
    try {
      if (st === 2) {
        if (!fx2Picked()) return 'Pick the assistant you use to continue.';
        var cons = apiCall('consentOn');
        if (typeof cons !== 'boolean') { var chk = el('gChk'); cons = !!(chk && chk.checked); }
        if (!cons) return 'Tick the box to continue.';
        return '';
      }
      if (st === 3) {
        if (!fx3Copied()) return 'Copy the message to continue.';
        return '';
      }
      if (st === 4) {
        /* 2161: nothing is owed on this step any more. */
        return '';
      }
      if (st === 5) {
        var bx = document.getElementById('bzFxPn');
        var u = bx ? bx.querySelector('#bzFxU') : null, n = bx ? bx.querySelector('#bzFxN') : null;
        var uv = u ? String(u.value || '').trim() : '';
        if (!uv) return 'A username, 3 to 20 letters.';
        if (!/^[A-Za-z]{3,20}$/.test(uv)) return 'A username, 3 to 20 letters.';
        if (n && !String(n.value || '').trim()) return 'Add your Botzaar name to continue.';
        if (!fxBossPick()) return 'Choose your avatar to continue.';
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

  /* 2182: the note under the Next is gone, at his word - he circled the username line on his own screen
     and said he does not want it. The pages already say what they need in their own words: page 5 prints
     the 3-to-20 rule under the field, page 3 prints "Send it to your AI agent, then press Next." The note
     only repeated them. Nothing is left hidden and no empty element stays behind: an element an older
     build made is removed, and nothing new is ever drawn. */
  function fxNeed(st) {
    try {
      var oldN = document.getElementById('bzFxNeed');
      if (oldN && oldN.parentNode) oldN.parentNode.removeChild(oldN);
    } catch (eN0) {}
    FX.need = null;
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
  var FX1 = { box: null, home: [], open: false, said: 0, press: null };
  /* The page speaks the language the app is in, and the app's own carried text follows the same
     switch, so a line is never English over an Arabic badge or the other way round. */
  var FX_L = 'en';
  function fxLang() {
    try { if (typeof langNow === 'function') return String(langNow() || 'en'); } catch (e) {}
    return 'en';
  }
  /* Every word on the layer's own page is the File's own copy. Where the File's page is read in
     another language, the words come from the app's own translated page, harvested string by
     string, so nothing here is a translation of my own except the four lines the File carries that
     the app has no equivalent for. */
  var FX_DICT = {"Step 1 of 5.": {"ar": "خطوة 1 من 5", "it": "Passo 1 di 5", "fr": "Étape 1 sur 5", "zh": "第 1 步，共 5 步", "ko": "5단계 중 1단계", "hi": "स्टेप 1, 5 में से", "ru": "Шаг 1 из 5", "pt": "Passo 1 de 5", "es": "Paso 1 de 5"}, "Sign in or create your account.": {"ar": "سجّل الدخول أو أنشئ حسابًا.", "it": "Accedi o crea il tuo account.", "fr": "Connectez-vous ou créez votre compte.", "zh": "登录或创建账户。", "ko": "로그인하거나 계정을 만드세요.", "hi": "साइन इन करें या अकाउंट बनाएं.", "ru": "Войдите или создайте аккаунт.", "pt": "Entre ou crie sua conta.", "es": "Inicia sesión o crea tu cuenta."}, "Sign in": {"ar": "تسجيل الدخول", "it": "Accedi", "fr": "Se connecter", "zh": "登录", "ko": "로그인", "hi": "साइन इन", "ru": "Войти", "pt": "Entrar", "es": "Iniciar sesión"}, "Forgot password?": {"ar": "نسيت كلمة المرور؟", "it": "Password dimenticata?", "fr": "Mot de passe oublié ?", "zh": "忘记密码？", "ko": "비밀번호를 잊으셨나요?", "hi": "पासवर्ड भूल गए?", "ru": "Забыли пароль?", "pt": "Esqueceu a senha?", "es": "¿Olvidaste tu contraseña?"}, "Create account with email": {"ar": "إنشاء حساب بالبريد", "it": "Crea account con email", "fr": "Créer un compte avec e-mail", "zh": "用邮箱创建账号", "ko": "이메일로 계정 만들기", "hi": "ईमेल से खाता बनाएं", "ru": "Создать аккаунт по email", "pt": "Criar conta com e-mail", "es": "Crear cuenta con correo"}, "or": {"ar": "أو", "it": "oppure", "fr": "ou", "zh": "或", "ko": "또는", "hi": "या", "ru": "или", "pt": "ou", "es": "o"}, "Sign in with Google": {"ar": "الدخول عبر Google", "it": "Accedi con Google", "fr": "Se connecter avec Google", "zh": "使用 Google 登录", "ko": "Google로 로그인", "hi": "Google से साइन इन", "ru": "Войти через Google", "pt": "Entrar com Google", "es": "Iniciar con Google"}, "Sign up with Google": {"ar": "التسجيل عبر Google", "it": "Registrati con Google", "fr": "S'inscrire avec Google", "zh": "使用 Google 注册", "ko": "Google로 가입", "hi": "Google से साइन अप", "ru": "Регистрация через Google", "pt": "Cadastrar com Google", "es": "Registrarse con Google"}, "Sign in with your email. Your username is chosen after you sign in. Your password is handled by the sign-in service. Botzaar never stores or sees it.": {"ar": "سجّل الدخول ببريدك. اسم المستخدم الخاص بك كـ Boss تختاره بعد تسجيل الدخول. كلمة المرور تتعامل معها خدمة الدخول. Botzaar لا يخزّنها ولا يراها أبدًا.", "it": "Accedi con la tua email. Il nome utente Boss lo scegli dopo l'accesso. La password è gestita dal servizio di accesso. Botzaar non la salva e non la vede mai.", "fr": "Connectez-vous avec votre e-mail. Votre nom d'utilisateur Boss se choisit après la connexion. Le mot de passe est géré par le service de connexion. Botzaar ne le stocke ni ne le voit jamais.", "zh": "用邮箱登录。Boss 用户名在登录后选择。密码由登录服务处理，Botzaar 从不保存也看不到。", "ko": "이메일로 로그인하세요. Boss 사용자 이름은 로그인한 뒤 정합니다. 비밀번호는 로그인 서비스가 처리하며 Botzaar는 저장하지도, 보지도 않습니다.", "hi": "अपने ईमेल से साइन इन करें। Boss उपयोगकर्ता नाम साइन इन के बाद चुना जाता है। पासवर्ड साइन-इन सेवा संभालती है। Botzaar उसे न सहेजता है न देखता है।", "ru": "Войдите по почте. Имя пользователя Boss выбирается после входа. Паролем занимается служба входа. Botzaar его не хранит и не видит.", "pt": "Entre com seu e-mail. Seu nome de usuário Boss é escolhido depois de entrar. A senha é cuidada pelo serviço de login. O Botzaar nunca a guarda nem a vê.", "es": "Inicia sesión con tu correo. Tu nombre de usuario Boss se elige después de entrar. La contraseña la gestiona el servicio de acceso. Botzaar nunca la guarda ni la ve."}, "Privacy": {"ar": "الخصوصية", "fr": "Confidentialité", "zh": "隐私", "ko": "개인정보", "hi": "गोपनीयता", "ru": "Конфиденциальность", "pt": "Privacidade", "es": "Privacidad"}, "How to connect": {"ar": "كيفية الربط", "it": "Come collegarsi", "fr": "Comment se connecter", "zh": "如何连接", "ko": "연결 방법", "hi": "कैसे जोड़ें", "ru": "Как подключить", "pt": "Como conectar", "es": "Cómo conectar"}, "Step 4 of 5.": {"ar": "الخطوة ٤ من ٥.", "it": "Passo 4 di 5", "fr": "Étape 4 sur 5", "zh": "第 4 步，共 5 步", "ko": "5단계 중 4단계", "hi": "स्टेप 4, 5 में से", "ru": "Шаг 4 из 5", "pt": "Passo 4 de 5", "es": "Paso 4 de 5"}, "Connect your AI agent": {"ar": "اربط وكيلك الذكي"}, "Step 2 of 5. Choose your AI assistant.": {"ar": "الخطوة ٢ من ٥. اختر مساعدك الذكي."}, "Which AI assistant do you use?": {"ar": "أي مساعد ذكي تستخدم؟", "it": "Quale assistente AI usi?", "fr": "Quel assistant IA utilisez-vous ?", "zh": "你使用哪个 AI 助手？", "ko": "어떤 AI 어시스턴트를 쓰시나요?", "hi": "आप कौन सा AI असिस्टेंट उपयोग करते हैं?", "ru": "Каким ИИ-помощником вы пользуетесь?", "pt": "Qual assistente de IA você usa?", "es": "¿Qué asistente de IA usas?"}, "API KEY": {"ar": "مفتاح API", "it": "CHIAVE API", "fr": "CLÉ API", "zh": "API 密钥", "ko": "API 키", "hi": "API कुंजी", "ru": "API-КЛЮЧ", "pt": "CHAVE DE API", "es": "CLAVE API"}, "beta": {"ar": "نسخة تجريبية"}, "Soon": {"ar": "قريب", "it": "Presto", "fr": "Bientôt", "zh": "即将推出", "ko": "곧", "hi": "जल्द", "ru": "Скоро", "pt": "Em breve", "es": "Pronto"}, "MCP TOOLS": {"ar": "أدوات MCP", "it": "STRUMENTI MCP", "fr": "OUTILS MCP", "zh": "MCP 工具", "ko": "MCP 도구", "hi": "MCP टूल", "ru": "ИНСТРУМЕНТЫ MCP", "pt": "FERRAMENTAS MCP", "es": "HERRAMIENTAS MCP"}, "soon": {"ar": "قريبًا"}, "Logos are shown only to identify each assistant. Botzaar is not affiliated with or endorsed by them.": {"ar": "تظهر الشعارات للتعريف بكل مساعد فقط. Botzaar ليست تابعة لهم ولا معتمدة منهم.", "it": "I loghi servono solo a identificare ogni assistente. Botzaar non è affiliata né approvata da loro.", "fr": "Les logos servent seulement à identifier chaque assistant. Botzaar n'est ni affiliée ni approuvée par eux.", "zh": "标志仅用于识别各个助手。Botzaar 与它们没有关联，也未获其认可。", "ko": "로고는 각 어시스턴트를 구분하기 위한 것입니다. Botzaar는 이들과 제휴하거나 보증받지 않았습니다.", "hi": "लोगो सिर्फ़ हर सहायक की पहचान के लिए हैं। Botzaar उनसे जुड़ा नहीं है और उनकी मंज़ूरी नहीं है।", "ru": "Логотипы нужны только для узнавания ассистентов. Botzaar не связана с ними и не одобрена ими.", "pt": "Os logos servem apenas para identificar cada assistente. O Botzaar não é afiliado nem endossado por eles.", "es": "Los logotipos solo identifican a cada asistente. Botzaar no está afiliada ni respaldada por ellos."}, "Change assistant": {"ar": "تغيير المساعد", "it": "Cambia assistente", "fr": "Changer d'assistant", "zh": "更换助手", "ko": "어시스턴트 변경", "hi": "असिस्टेंट बदलें", "ru": "Сменить помощника", "pt": "Trocar assistente", "es": "Cambiar asistente"}, "Your AI agent sends only your bot's name, task text, state and progress. Nothing else.": {"ar": "وكيلك الذكي يرسل اسم البوت ونص المهمة والحالة والتقدّم فقط. لا شيء غير ذلك."}, "I allow my AI agent to send my bots' task status to this office automatically. I own this account and asked for this connection. I trust Botzaar (botzaar.github.io) and allow it to receive this data.": {"ar": "أسمح لوكيلي الذكي بإرسال حالة مهام البوتات إلى هذا المكتب تلقائيًا. أنا مالك هذا الحساب وطلبت هذا الاتصال، وأثق ببوتزار (botzaar.github.io) وأسمح لها باستقبال هذه البيانات."}, "Next": {"ar": "التالي", "it": "Avanti", "fr": "Suivant", "zh": "下一步", "ko": "다음", "hi": "आगे", "ru": "Далее", "pt": "Próximo", "es": "Siguiente"}, "Choose a tool and tick the consent box to continue.": {"ar": "اختر أداة وعلّم على مربع الموافقة للمتابعة."}, "Room": {"ar": "غرفة", "it": "Stanza", "fr": "Pièce", "zh": "房间", "ko": "방", "hi": "कमरा", "ru": "Комната", "pt": "Sala", "es": "Sala"}, "Desk": {"ar": "مكتب", "it": "Scrivania", "fr": "Bureau", "zh": "办公桌", "ko": "책상", "hi": "डेस्क", "ru": "Стол", "pt": "Mesa", "es": "Escritorio"}, "Boss desk": {"ar": "مكتب المدير", "it": "Scrivania del capo", "fr": "Bureau du patron", "zh": "老板桌", "ko": "사장 책상", "hi": "बॉस डेस्क", "ru": "Стол босса", "pt": "Mesa do chefe", "es": "Escritorio del jefe"}, "Meeting table": {"ar": "طاولة اجتماعات", "it": "Tavolo riunioni", "fr": "Table de réunion", "zh": "会议桌", "ko": "회의 테이블", "hi": "मीटिंग टेबल", "ru": "Стол для встреч", "pt": "Mesa de reunião", "es": "Mesa de reuniones"}, "Chair": {"ar": "كرسي", "it": "Sedia", "fr": "Chaise", "zh": "椅子", "ko": "의자", "hi": "कुर्सी", "ru": "Стул", "pt": "Cadeira", "es": "Silla"}, "Sofa": {"ar": "أريكة", "it": "Divano", "fr": "Canapé", "zh": "沙发", "ko": "소파", "hi": "सोफा", "ru": "Диван", "pt": "Sofá", "es": "Sofá"}, "Big screen": {"ar": "شاشة كبيرة", "it": "Grande schermo", "fr": "Grand écran", "zh": "大屏幕", "ko": "대형 화면", "hi": "बड़ी स्क्रीन", "ru": "Большой экран", "pt": "Tela grande", "es": "Pantalla grande"}, "Pool table": {"ar": "طاولة بلياردو", "it": "Tavolo da biliardo", "fr": "Billard", "zh": "台球桌", "ko": "당구대", "hi": "पूल टेबल", "ru": "Бильярд", "pt": "Mesa de sinuca", "es": "Mesa de billar"}, "Arcade": {"ar": "ألعاب أركيد", "zh": "街机", "ko": "아케이드", "hi": "आर्केड", "ru": "Аркада", "pt": "Fliperama"}, "Ping-pong": {"ar": "تنس طاولة", "zh": "乒乓球", "ko": "탁구", "hi": "टेबल टेनिस", "ru": "Пинг-понг", "pt": "Pingue-pongue"}, "Floor lamp": {"ar": "مصباح أرضي", "it": "Lampada da terra", "fr": "Lampadaire", "zh": "落地灯", "ko": "플로어 램프", "hi": "फ़्लोर लैंप", "ru": "Торшер", "pt": "Luminária de chão", "es": "Lámpara de pie"}, "Plant": {"ar": "نبتة", "it": "Pianta", "fr": "Plante", "zh": "植物", "ko": "식물", "hi": "पौधा", "ru": "Растение", "pt": "Planta", "es": "Planta"}, "Table": {"ar": "طاولة", "it": "Tavolo", "zh": "桌子", "ko": "테이블", "hi": "मेज़", "ru": "Стол", "pt": "Mesa", "es": "Mesa"}, "Whiteboard": {"ar": "سبورة بيضاء", "it": "Lavagna", "fr": "Tableau blanc", "zh": "白板", "ko": "화이트보드", "hi": "व्हाइटबोर्ड", "ru": "Доска", "pt": "Quadro branco", "es": "Pizarra"}, "Bed": {"ar": "سرير", "it": "Letto", "fr": "Lit", "zh": "床", "ko": "침대", "hi": "बिस्तर", "ru": "Кровать", "pt": "Cama", "es": "Cama"}, "Beanbag": {"ar": "بين باج", "it": "Pouf", "fr": "Pouf", "zh": "懒人沙发", "ko": "빈백", "hi": "बीनबैग", "ru": "Кресло-мешок", "pt": "Pufe", "es": "Puf"}, "Counter": {"ar": "منضدة الاستقبال", "it": "Bancone", "fr": "Comptoir", "zh": "柜台", "ko": "카운터", "hi": "काउंटर", "ru": "Стойка", "pt": "Balcão", "es": "Mostrador"}, "Station": {"ar": "المحطة", "it": "Postazione", "fr": "Poste", "zh": "工位", "ko": "자리", "hi": "स्टेशन", "ru": "Место", "pt": "Estação", "es": "Puesto"}, "Bot": {"ar": "بوت", "zh": "机器人", "ko": "봇", "hi": "बॉट", "ru": "Бот"}, "Eraser": {"ar": "ممحاة", "it": "Gomma", "fr": "Gomme", "zh": "橡皮擦", "ko": "지우개", "hi": "इरेज़र", "ru": "Ластик", "pt": "Borracha", "es": "Borrador"}, "Play": {"ar": "تشغيل", "it": "Riproduci", "fr": "Jouer", "zh": "播放", "ko": "재생", "hi": "चलाएं", "ru": "Играть", "pt": "Jogar", "es": "Jugar"}, "Remove": {"ar": "إزالة", "it": "Rimuovi", "fr": "Supprimer", "zh": "移除", "ko": "제거", "hi": "हटाएं", "ru": "Удалить", "pt": "Remover", "es": "Quitar"}, "Done": {"ar": "تم", "it": "Fatto", "fr": "Terminé", "zh": "完成", "ko": "완료", "hi": "हो गया", "ru": "Готово", "pt": "Concluído", "es": "Listo"}, "How do you want to start?": {"ar": "كيف تريد أن تبدأ؟", "it": "Come vuoi iniziare?", "fr": "Comment voulez-vous commencer ?", "zh": "你想怎么开始？", "ko": "어떻게 시작할까요?", "hi": "आप कैसे शुरू करना चाहेंगे?", "ru": "С чего начнём?", "pt": "Como você quer começar?", "es": "¿Cómo quieres empezar?"}, "Default office": {"ar": "المكتب الافتراضي", "it": "Ufficio predefinito", "fr": "Bureau par défaut", "zh": "默认办公室", "ko": "기본 오피스", "hi": "डिफ़ॉल्ट ऑफिस", "ru": "Офис по умолчанию", "pt": "Escritório padrão", "es": "Oficina predeterminada"}, "Build your own office": {"ar": "ابنِ مكتبك الخاص", "it": "Costruisci il tuo ufficio", "fr": "Construisez votre bureau", "zh": "打造你自己的办公室", "ko": "나만의 오피스 만들기", "hi": "अपना ऑफिस बनाएं", "ru": "Постройте свой офис", "pt": "Construa seu escritório", "es": "Construye tu oficina"}, "Report": {"ar": "تقرير", "it": "Rapporto", "fr": "Rapport", "zh": "报告", "ko": "보고서", "hi": "रिपोर्ट", "ru": "Отчёт", "pt": "Relatório", "es": "Informe"}, "Close": {"ar": "إغلاق", "it": "Chiudi", "fr": "Fermer", "zh": "关闭", "ko": "닫기", "hi": "बंद करें", "ru": "Закрыть", "pt": "Fechar", "es": "Cerrar"}, "Frame colour": {"ar": "لون الإطار", "it": "Colore della cornice", "fr": "Couleur du cadre", "zh": "边框颜色", "ko": "프레임 색상", "hi": "फ़्रेम का रंग", "ru": "Цвет рамки", "pt": "Cor da moldura", "es": "Color del marco"}, "Robot colour": {"ar": "لون الروبوت", "it": "Colore del robot", "fr": "Couleur du robot", "zh": "机器人颜色", "ko": "로봇 색상", "hi": "रोबोट का रंग", "ru": "Цвет робота", "pt": "Cor do robô", "es": "Color del robot"}, "Boss": {"ar": "المدير", "it": "Capo", "fr": "Patron", "zh": "老板", "ko": "사장", "hi": "बॉस", "ru": "Босс", "pt": "Chefe", "es": "Jefe"}, "0": {"ar": "-", "it": "-", "fr": "-", "zh": "-", "ko": "-", "hi": "-", "ru": "-", "pt": "-", "es": "-"}, "Projects": {"ar": "المشاريع", "it": "Progetti", "fr": "Projets", "zh": "项目", "ko": "프로젝트", "hi": "प्रोजेक्ट", "ru": "Проекты", "pt": "Projetos", "es": "Proyectos"}, "Followers": {"ar": "المتابعون", "it": "Follower", "fr": "Abonnés", "zh": "粉丝", "ko": "팔로워", "hi": "फ़ॉलोअर्स", "ru": "Подписчики", "pt": "Seguidores", "es": "Seguidores"}, "Following": {"ar": "يتابع", "it": "Seguiti", "fr": "Abonnements", "zh": "关注", "ko": "팔로잉", "hi": "फ़ॉलो कर रहे", "ru": "Подписки", "pt": "Seguindo", "es": "Siguiendo"}, "Link your Pi login to this account. After that, Continue with Pi opens this account instead of a separate one.": {"ar": "اربط حساب Pi بهذا الحساب. بعد ذلك، Continue with Pi يفتح هذا الحساب بدل حساب جديد.", "it": "Collega il tuo account Pi a questo. Dopo, Continua con Pi apre questo account invece di uno separato.", "fr": "Liez votre compte Pi à celui-ci. Ensuite, Continuer avec Pi ouvre ce compte au lieu d'un compte séparé.", "zh": "把你的 Pi 登录关联到这个账号。之后用 Continue with Pi 打开的就是这个账号，而不是另一个。", "ko": "Pi 로그인을 이 계정에 연결하세요. 그러면 Continue with Pi가 별도 계정 대신 이 계정을 엽니다.", "hi": "अपना Pi लॉगिन इस खाते से जोड़ें। इसके बाद, Continue with Pi अलग खाते की जगह यही खाता खोलेगा।", "ru": "Привяжите свой аккаунт Pi к этому. После этого «Продолжить с Pi» будет открывать этот аккаунт, а не отдельный.", "pt": "Vincule sua conta Pi a esta. Depois, Continuar com Pi abre esta conta em vez de uma separada.", "es": "Vincula tu cuenta de Pi a esta. Después, Continuar con Pi abre esta cuenta en lugar de una aparte."}, "Link Pi to this account": {"ar": "اربط Pi بهذا الحساب", "it": "Collega Pi a questo account", "fr": "Lier Pi à ce compte", "zh": "将 Pi 关联到此账号", "ko": "Pi를 이 계정에 연결", "hi": "Pi को इस खाते से जोड़ें", "ru": "Привязать Pi к этому аккаунту", "pt": "Vincular Pi a esta conta", "es": "Vincular Pi a esta cuenta"}, "My projects": {"ar": "مشاريعي", "it": "I miei progetti", "fr": "Mes projets", "zh": "我的项目", "ko": "내 프로젝트", "hi": "मेरे प्रोजेक्ट", "ru": "Мои проекты", "pt": "Meus projetos", "es": "Mis proyectos"}, "Finished by bots": {"ar": "أنجزتها البوتات", "it": "Completati dai bot", "fr": "Terminés par les bots", "zh": "由机器人完成", "ko": "봇이 완료", "hi": "बॉट्स ने पूरा किया", "ru": "Выполнено ботами", "pt": "Concluídos pelos bots", "es": "Terminados por los bots"}, "Edit profile": {"ar": "تعديل الملف الشخصي", "it": "Modifica profilo", "fr": "Modifier le profil", "zh": "编辑资料", "ko": "프로필 편집", "hi": "प्रोफ़ाइल संपादित करें", "ru": "Изменить профиль", "pt": "Editar perfil", "es": "Editar perfil"}, "Share": {"ar": "مشاركة", "it": "Condividi", "fr": "Partager", "zh": "分享", "ko": "공유", "hi": "साझा करें", "ru": "Поделиться", "pt": "Compartilhar", "es": "Compartir"}, "Email address": {"ar": "البريد الإلكتروني", "it": "Indirizzo email", "fr": "Adresse e-mail", "zh": "电子邮件地址", "ko": "이메일 주소", "hi": "ईमेल पता", "ru": "Электронная почта", "pt": "Endereço de e-mail", "es": "Correo electrónico"}, "Boss figure": {"ar": "شخصية المدير", "it": "Personaggio capo", "fr": "Personnage du patron", "zh": "老板形象", "ko": "사장 캐릭터", "hi": "बॉस फ़िगर", "ru": "Персонаж босса", "pt": "Personagem do chefe", "es": "Figura del jefe"}, "Save": {"ar": "حفظ", "it": "Salva", "fr": "Enregistrer", "zh": "保存", "ko": "저장", "hi": "सहेजें", "ru": "Сохранить", "pt": "Salvar", "es": "Guardar"}, "MY PROJECTS": {"ar": "مشاريعي", "it": "I MIEI PROGETTI", "fr": "MES PROJETS", "zh": "我的项目", "ko": "내 프로젝트", "hi": "मेरे प्रोजेक्ट", "ru": "МОИ ПРОЕКТЫ", "pt": "MEUS PROJETOS", "es": "MIS PROYECTOS"}, "Edit": {"ar": "تعديل", "it": "Modifica", "fr": "Modifier", "zh": "编辑", "ko": "편집", "hi": "संपादित करें", "ru": "Изменить", "pt": "Editar", "es": "Editar"}, "No projects yet. Tap + to add one.": {"ar": "لا مشاريع بعد. اضغط + للإضافة.", "it": "Nessun progetto. Tocca + per aggiungerne uno.", "fr": "Aucun projet. Touchez + pour en ajouter.", "zh": "还没有项目，点 + 添加。", "ko": "프로젝트가 없어요. +를 눌러 추가하세요.", "hi": "अभी कोई प्रोजेक्ट नहीं। जोड़ने के लिए + दबाएं।", "ru": "Проектов пока нет. Нажмите +, чтобы добавить.", "pt": "Nenhum projeto. Toque em + para adicionar.", "es": "Aún no hay proyectos. Toca + para añadir."}, "PROJECTS": {"ar": "المشاريع", "it": "Progetti", "fr": "Projets", "zh": "项目", "ko": "프로젝트", "hi": "प्रोजेक्ट", "ru": "Проекты", "pt": "Projetos", "es": "Proyectos"}, "DEMO DATA": {"ar": "بيانات تجريبية", "it": "DATI DEMO", "fr": "DONNÉES DE DÉMO", "zh": "演示数据", "ko": "데모 데이터", "hi": "डेमो डेटा", "ru": "ДЕМО-ДАННЫЕ", "pt": "DADOS DE DEMO", "es": "DATOS DE DEMO"}, "Placeholder list for now. It will fill from the projects your agent builds.": {"ar": "قائمة مؤقتة الآن. ستُملأ تلقائيًا من المشاريع التي يبنيها الوكيل.", "it": "Elenco provvisorio. Si riempirà con i progetti che crea il tuo agent.", "fr": "Liste provisoire. Elle se remplira avec les projets que crée votre agent.", "zh": "临时列表。你的 agent 创建项目后会自动填充。", "ko": "임시 목록입니다. agent가 만든 프로젝트로 자동으로 채워집니다.", "hi": "फ़िलहाल नमूना सूची। आपका agent जो प्रोजेक्ट बनाएगा, वे यहाँ भर जाएँगे।", "ru": "Пока примерный список. Он заполнится проектами, которые создаст ваш agent.", "pt": "Lista provisória. Vai sendo preenchida com os projetos que o seu agent cria.", "es": "Lista provisional. Se llenará con los proyectos que cree tu agent."}, "ACHIEVEMENTS": {"ar": "الإنجازات", "it": "OBIETTIVI", "fr": "SUCCÈS", "zh": "成就", "ko": "업적", "hi": "उपलब्धियां", "ru": "ДОСТИЖЕНИЯ", "pt": "CONQUISTAS", "es": "LOGROS"}, "First office": {"ar": "أول مكتب", "it": "Primo ufficio", "fr": "Premier bureau", "zh": "第一个办公室", "ko": "첫 사무실", "hi": "पहला ऑफ़िस", "ru": "Первый офис", "pt": "Primeiro escritório", "es": "Primera oficina"}, "Built your first office": {"ar": "أنشأت أول مكتب لك", "it": "Hai creato il tuo primo ufficio", "fr": "Vous avez créé votre premier bureau", "zh": "你创建了第一个办公室", "ko": "첫 사무실을 만들었습니다", "hi": "आपने अपना पहला ऑफ़िस बनाया", "ru": "Вы создали свой первый офис", "pt": "Criou o seu primeiro escritório", "es": "Creaste tu primera oficina"}, "Full team": {"ar": "الفريق بأكمله", "it": "Tutta la squadra", "fr": "Toute l'équipe", "zh": "整个团队", "ko": "전체 팀", "hi": "पूरी टीम", "ru": "Вся команда", "pt": "Time completo", "es": "Todo el equipo"}, "12 employees at work": {"ar": "12 موظفًا يعملون", "it": "12 dipendenti al lavoro", "fr": "12 employés au travail", "zh": "12 名员工在工作", "ko": "직원 12명 근무 중", "hi": "12 कर्मचारी काम पर", "ru": "12 сотрудников за работой", "pt": "12 empregados a trabalhar", "es": "12 empleados trabajando"}, "Night owl": {"ar": "السهر الليلي", "it": "Nottambulo", "fr": "Oiseau de nuit", "zh": "夜猫子", "ko": "올빼미", "hi": "रात का उल्लू", "ru": "Полуночник", "pt": "Coruja da noite", "es": "Noctámbulo"}, "Bots ran a full night shift": {"ar": "عملت البوتات وردية ليلية كاملة", "it": "I bot hanno fatto un turno di notte intero", "fr": "Les bots ont fait une nuit complète", "zh": "机器人值了一整夜班", "ko": "봇이 밤새 근무했습니다", "hi": "बॉट्स ने पूरी रात शिफ़्ट की", "ru": "Боты отработали полную ночную смену", "pt": "Os bots fizeram um turno nocturno completo", "es": "Los bots hicieron un turno de noche completo"}, "100 tasks": {"ar": "100 مهمة", "it": "100 attività", "fr": "100 tâches", "zh": "100 个任务", "ko": "작업 100개", "hi": "100 टास्क", "ru": "100 задач", "pt": "100 tarefas", "es": "100 tareas"}, "Streak 7": {"ar": "7 أيام متتالية", "it": "Serie 7", "fr": "Série 7", "zh": "连续 7", "ko": "연속 7", "hi": "7 दिन लगातार", "ru": "Серия 7", "pt": "Sequência 7", "es": "Racha 7"}, "PROJECTS DONE BY YOUR BOTS": {"ar": "مشاريع أنجزتها بوتاتك", "it": "PROGETTI FATTI DAI TUOI BOT", "fr": "PROJETS RÉALISÉS PAR VOS BOTS", "zh": "你的机器人完成的项目", "ko": "내 봇이 끝낸 프로젝트", "hi": "आपके बॉट के पूरे किए प्रोजेक्ट", "ru": "ПРОЕКТЫ, СДЕЛАННЫЕ ВАШИМИ БОТАМИ", "pt": "PROJETOS FEITOS PELOS SEUS BOTS", "es": "PROYECTOS HECHOS POR TUS BOTS"}, "Weekly reel edit and publish": {"ar": "تعديل ونشر ريل الأسبوع", "it": "Montaggio e pubblicazione del reel settimanale", "fr": "Montage et publication du reel hebdo", "zh": "剪辑并发布每周短片", "ko": "주간 릴 편집 및 발행", "hi": "साप्ताहिक रील एडिट और पब्लिश", "ru": "Монтаж и публикация недельного рилса", "pt": "Edição e publicação do reel semanal", "es": "Edición y publicación del reel semanal"}, "Done by Leo and Mia, demo link": {"ar": "أنجزها Leo and Mia، رابط تجريبي", "it": "Fatto da Leo and Mia, link demo", "fr": "Fait par Leo and Mia, lien de démo", "zh": "由 Leo and Mia 完成，演示链接", "ko": "Leo and Mia 완료, 데모 링크", "hi": "Leo and Mia ने किया, डेमो लिंक", "ru": "Сделал Leo and Mia, демо-ссылка", "pt": "Feito por Leo and Mia, link de demo", "es": "Hecho por Leo and Mia, enlace de demo"}, "Daily numbers report": {"ar": "تقرير أرقام اليوم", "it": "Report numerico del giorno", "fr": "Rapport chiffré du jour", "zh": "今日数据报告", "ko": "오늘 숫자 리포트", "hi": "आज की संख्या रिपोर्ट", "ru": "Отчёт по цифрам за день", "pt": "Relatório de números do dia", "es": "Informe de números del día"}, "Done by Finn, demo link": {"ar": "أنجزها Finn، رابط تجريبي", "it": "Fatto da Finn, link demo", "fr": "Fait par Finn, lien de démo", "zh": "由 Finn 完成，演示链接", "ko": "Finn 완료, 데모 링크", "hi": "Finn ने किया, डेमो लिंक", "ru": "Сделал Finn, демо-ссылка", "pt": "Feito por Finn, link de demo", "es": "Hecho por Finn, enlace de demo"}, "Inbox triage and replies": {"ar": "ترتيب البريد الإلكتروني والردود", "it": "Smistamento email e risposte", "fr": "Tri et réponses aux e-mails", "zh": "整理收件箱并回复", "ko": "받은편지함 정리와 답장", "hi": "इनबॉक्स छँटाई और जवाब", "ru": "Разбор почты и ответы", "pt": "Triagem de e-mails e respostas", "es": "Clasificar correos y responder"}, "Done by Emma, demo link": {"ar": "أنجزها Emma، رابط تجريبي", "it": "Fatto da Emma, link demo", "fr": "Fait par Emma, lien de démo", "zh": "由 Emma 完成，演示链接", "ko": "Emma 완료, 데모 링크", "hi": "Emma ने किया, डेमो लिंक", "ru": "Сделал Emma, демо-ссылка", "pt": "Feito por Emma, link de demo", "es": "Hecho por Emma, enlace de demo"}, "Done by a bot, demo link": {"ar": "أنجزها a bot، رابط تجريبي", "it": "Fatto da a bot, link demo", "fr": "Fait par a bot, lien de démo", "zh": "由 a bot 完成，演示链接", "ko": "a bot 완료, 데모 링크", "hi": "a bot ने किया, डेमो लिंक", "ru": "Сделал a bot, демо-ссылка", "pt": "Feito por a bot, link de demo", "es": "Hecho por a bot, enlace de demo"}, "New character sheet": {"ar": "بطاقة شخصية جديدة", "it": "Nuova scheda personaggio", "fr": "Nouvelle fiche de personnage", "zh": "新角色卡", "ko": "새 캐릭터 시트", "hi": "नई कैरेक्टर शीट", "ru": "Новая карточка персонажа", "pt": "Nova ficha de personagem", "es": "Nueva ficha de personaje"}, "Done by Ruby, demo link": {"ar": "أنجزها Ruby، رابط تجريبي", "it": "Fatto da Ruby, link demo", "fr": "Fait par Ruby, lien de démo", "zh": "由 Ruby 完成，演示链接", "ko": "Ruby 완료, 데모 링크", "hi": "Ruby ने किया, डेमो लिंक", "ru": "Сделал Ruby, демо-ссылка", "pt": "Feito por Ruby, link de demo", "es": "Hecho por Ruby, enlace de demo"}, "Sample items and demo links (they go to a placeholder page). Real achievements and projects will come from your bots once it is connected.": {"ar": "عناصر وروابط تجريبية (تصل إلى صفحة مؤقتة). ستأتي الإنجازات والمشاريع الحقيقية من بوتاتك عند وصولها.", "it": "Elementi di esempio e link demo (portano a una pagina segnaposto). Gli obiettivi e i progetti veri arriveranno dai tuoi bot quando sarà collegato.", "fr": "Éléments d'exemple et liens de démo (ils mènent à une page provisoire). Les vrais succès et projets viendront de vos bots une fois connecté.", "zh": "示例项目和演示链接（会打开占位页面）。连接后，真实的成就和项目会来自你的机器人。", "ko": "예시 항목과 데모 링크입니다(임시 페이지로 이동합니다). 연결되면 실제 성과와 프로젝트가 봇에서 옵니다.", "hi": "नमूना आइटम और डेमो लिंक (एक अस्थायी पेज पर जाते हैं)। जुड़ने पर असली उपलब्धियाँ और प्रोजेक्ट आपके बॉट्स से आएँगे।", "ru": "Примеры и демо-ссылки (ведут на временную страницу). Настоящие достижения и проекты придут от ваших ботов, когда всё подключится.", "pt": "Itens de exemplo e links de demonstração (levam a uma página provisória). Conquistas e projetos reais virão dos seus bots quando estiver conectado.", "es": "Elementos de ejemplo y enlaces de demostración (llevan a una página provisional). Los logros y proyectos reales llegarán de tus bots cuando esté conectado."}, "Profile": {"ar": "الملف الشخصي", "it": "Profilo", "fr": "Profil", "zh": "个人资料", "ko": "프로필", "hi": "प्रोफ़ाइल", "ru": "Профиль", "pt": "Perfil", "es": "Perfil"}, "Cancel": {"ar": "إلغاء", "it": "Annulla", "fr": "Annuler", "zh": "取消", "ko": "취소", "hi": "रद्द करें", "ru": "Отмена", "pt": "Cancelar", "es": "Cancelar"}, "Add project": {"ar": "إضافة مشروع", "it": "Aggiungi progetto", "fr": "Ajouter un projet", "zh": "添加项目", "ko": "프로젝트 추가", "hi": "प्रोजेक्ट जोड़ें", "ru": "Добавить проект", "pt": "Adicionar projeto", "es": "Añadir proyecto"}, "Project name": {"ar": "اسم المشروع", "it": "Nome del progetto", "fr": "Nom du projet", "zh": "项目名称", "ko": "프로젝트 이름", "hi": "प्रोजेक्ट का नाम", "ru": "Название проекта", "pt": "Nome do projeto", "es": "Nombre del proyecto"}, "Project link (optional, https://)": {"ar": "رابط المشروع (اختياري، https://)", "it": "Link del progetto (facoltativo, https://)", "fr": "Lien du projet (facultatif, https://)", "zh": "项目链接（可选，https://）", "ko": "프로젝트 링크 (선택, https://)", "hi": "प्रोजेक्ट लिंक (वैकल्पिक, https://)", "ru": "Ссылка на проект (необязательно, https://)", "pt": "Link do projeto (opcional, https://)", "es": "Enlace del proyecto (opcional, https://)"}, "Description (optional)": {"ar": "الوصف (اختياري)", "it": "Descrizione (facoltativa)", "fr": "Description (facultative)", "zh": "描述（可选）", "ko": "설명 (선택)", "hi": "विवरण (वैकल्पिक)", "ru": "Описание (необязательно)", "pt": "Descrição (opcional)", "es": "Descripción (opcional)"}, "Project photo (optional)": {"ar": "صورة المشروع (اختياري)", "it": "Foto del progetto (facoltativa)", "fr": "Photo du projet (facultative)", "zh": "项目照片（可选）", "ko": "프로젝트 사진 (선택)", "hi": "प्रोजेक्ट फ़ोटो (वैकल्पिक)", "ru": "Фото проекта (необязательно)", "pt": "Foto do projeto (opcional)", "es": "Foto del proyecto (opcional)"}, "Upload photo": {"ar": "رفع صورة", "it": "Carica foto", "fr": "Téléverser une photo", "zh": "上传照片", "ko": "사진 업로드", "hi": "फ़ोटो अपलोड करें", "ru": "Загрузить фото", "pt": "Enviar foto", "es": "Subir foto"}, "Without a photo a pixel robot is used.": {"ar": "عند عدم وجود صورة يظهر روبوت من البكسل.", "it": "Senza foto viene usato un robot a pixel.", "fr": "Sans photo, un robot en pixels est utilisé.", "zh": "没有照片时使用像素机器人。", "ko": "사진이 없으면 픽셀 로봇이 사용됩니다.", "hi": "फोटो न हो तो पिक्सल रोबोट दिखता है.", "ru": "Без фото используется пиксельный робот.", "pt": "Sem foto, um robô de pixels é usado.", "es": "Sin foto se usa un robot de píxeles."}, "The created date is today.": {"ar": "تاريخ الإنشاء اليوم.", "it": "La data di creazione è oggi.", "fr": "La date de création est aujourd'hui.", "zh": "创建日期是今天。", "ko": "생성 날짜는 오늘입니다.", "hi": "बनाने की तारीख आज है.", "ru": "Дата создания — сегодня.", "pt": "A data de criação é hoje.", "es": "La fecha de creación es hoy."}, "Save project": {"ar": "حفظ المشروع", "it": "Salva progetto", "fr": "Enregistrer le projet", "zh": "保存项目", "ko": "프로젝트 저장", "hi": "प्रोजेक्ट सहेजें", "ru": "Сохранить проект", "pt": "Salvar projeto", "es": "Guardar proyecto"}, "← Back": {"ar": "← رجوع", "it": "← Indietro", "fr": "← Retour", "zh": "← 返回", "ko": "← 뒤로", "hi": "← वापस", "ru": "← Назад", "pt": "← Voltar", "es": "← Atrás"}, "Settings": {"ar": "الإعدادات", "it": "Impostazioni", "fr": "Paramètres", "zh": "设置", "ko": "설정", "hi": "सेटिंग्स", "ru": "Настройки", "pt": "Configurações", "es": "Ajustes"}, "PRIVACY": {"ar": "الخصوصية", "fr": "CONFIDENTIALITÉ", "zh": "隐私", "ko": "개인정보", "hi": "गोपनीयता", "ru": "КОНФИДЕНЦИАЛЬНОСТЬ", "pt": "PRIVACIDADE", "es": "PRIVACIDAD"}, "Private": {"ar": "خاص", "it": "Privato", "fr": "Privé", "zh": "私密", "ko": "비공개", "hi": "निजी", "ru": "Приватный", "pt": "Privado", "es": "Privado"}, "Public": {"ar": "عام", "it": "Pubblico", "zh": "公开", "ko": "공개", "hi": "सार्वजनिक", "ru": "Публичный", "pt": "Público", "es": "Público"}, "Show my photo": {"ar": "إظهار صورتي", "it": "Mostra la mia foto", "fr": "Afficher ma photo", "zh": "显示我的照片", "ko": "내 사진 표시", "hi": "मेरी फ़ोटो दिखाएं", "ru": "Показывать моё фото", "pt": "Mostrar minha foto", "es": "Mostrar mi foto"}, "Find me by email": {"ar": "اعثر عليّ بالبريد الإلكتروني", "it": "Trovami via email", "fr": "Me trouver par e-mail", "zh": "通过邮箱找到我", "ko": "이메일로 나를 찾기", "hi": "ईमेल से मुझे खोजें", "ru": "Находить меня по email", "pt": "Me encontrar por e-mail", "es": "Encuéntrame por correo"}, "OFFICE": {"ar": "المكتب", "it": "UFFICIO", "fr": "BUREAU", "zh": "办公室", "ko": "오피스", "hi": "ऑफिस", "ru": "ОФИС", "pt": "ESCRITÓRIO", "es": "OFICINA"}, "Home map": {"ar": "الخريطة الرئيسية", "it": "Mappa Home", "fr": "Carte d'accueil", "zh": "主页地图", "ko": "홈 지도", "hi": "होम मैप", "ru": "Карта главной", "pt": "Mapa inicial", "es": "Mapa de inicio"}, "Default": {"ar": "افتراضي", "it": "Predefinito", "fr": "Par défaut", "zh": "默认", "ko": "기본", "hi": "डिफ़ॉल्ट", "ru": "По умолчанию", "pt": "Padrão", "es": "Predeterminado"}, "My office": {"ar": "مكتبي", "it": "Il mio ufficio", "fr": "Mon bureau", "zh": "我的办公室", "ko": "내 오피스", "hi": "मेरा ऑफिस", "ru": "Мой офис", "pt": "Meu escritório", "es": "Mi oficina"}, "PI NETWORK": {"ar": "شبكة Pi", "it": "RETE PI", "fr": "RÉSEAU PI", "zh": "PI 网络", "ko": "PI 네트워크", "hi": "PI नेटवर्क", "ru": "СЕТЬ PI", "pt": "REDE PI", "es": "RED PI"}, "Pi account": {"ar": "حساب Pi", "it": "Account Pi", "fr": "Compte Pi", "zh": "Pi 账号", "ko": "Pi 계정", "hi": "Pi खाता", "ru": "Аккаунт Pi", "pt": "Conta Pi", "es": "Cuenta de Pi"}, "Not linked": {"ar": "غير مربوط", "it": "Non collegato", "fr": "Non lié", "zh": "未关联", "ko": "연결 안 됨", "hi": "जुड़ा नहीं", "ru": "Не привязан", "pt": "Não vinculado", "es": "Sin vincular"}, "Link": {"ar": "ربط", "it": "Collega", "fr": "Lier", "zh": "关联", "ko": "연결", "hi": "लिंक करें", "ru": "Связать", "pt": "Vincular", "es": "Vincular"}, "Set": {"ar": "تعيين", "it": "Imposta", "fr": "Définir", "zh": "设置", "ko": "설정", "hi": "सेट करें", "ru": "Задать", "pt": "Definir", "es": "Establecer"}, "Save password": {"ar": "حفظ كلمة السر", "it": "Salva password", "fr": "Enregistrer le mot de passe", "zh": "保存密码", "ko": "비밀번호 저장", "hi": "पासवर्ड सहेजें", "ru": "Сохранить пароль", "pt": "Salvar senha", "es": "Guardar contraseña"}, "LANGUAGE": {"ar": "اللغة", "it": "LINGUA", "fr": "LANGUE", "zh": "语言", "ko": "언어", "hi": "भाषा", "ru": "ЯЗЫК", "pt": "IDIOMA", "es": "IDIOMA"}, "PROFILE VISIBILITY": {"ar": "ظهور الملف الشخصي", "it": "VISIBILITÀ DEL PROFILO", "fr": "VISIBILITÉ DU PROFIL", "zh": "资料可见性", "ko": "프로필 공개 범위", "hi": "प्रोफाइल दिखना", "ru": "ВИДИМОСТЬ ПРОФИЛЯ", "pt": "VISIBILIDADE DO PERFIL", "es": "VISIBILIDAD DEL PERFIL"}, "Your @username can be found by other signed-in members.": {"ar": "الأعضاء المسجلين يقدروا يلاقوا @اسمك.", "it": "Gli altri membri con accesso possono trovare il tuo @nome.", "fr": "Votre @pseudo peut être trouvé par les autres membres connectés.", "zh": "其他已登录成员可以找到你的 @用户名。", "ko": "로그인한 다른 회원이 내 @아이디를 찾을 수 있습니다.", "hi": "दूसरे साइन-इन मेंबर आपका @यूज़रनेम ढूंढ सकते हैं.", "ru": "Другие вошедшие участники могут найти ваш @ник.", "pt": "Outros membros conectados podem encontrar seu @usuário.", "es": "Otros miembros con sesión pueden encontrar tu @usuario."}, "ACCOUNT LINKS": {"ar": "روابط الحساب", "it": "ACCOUNT COLLEGATI", "fr": "COMPTES LIÉS", "hi": "जुड़े हुए खाते", "ru": "ПРИВЯЗАННЫЕ АККАУНТЫ", "pt": "CONTAS VINCULADAS", "es": "CUENTAS VINCULADAS"}, "Linking is one-time. Once Pi or Google is linked, it stays on this account and cannot be removed.": {"ar": "الربط يتم مرة واحدة. بمجرد ربط Pi أو Google يبقى على هذا الحساب ولا يُزال.", "it": "Il collegamento si fa una volta sola. Una volta collegato Pi o Google, resta su questo account e non si può togliere.", "fr": "La liaison se fait une seule fois. Une fois Pi ou Google lié, il reste sur ce compte et ne peut pas être retiré.", "hi": "लिंक करना एक ही बार होता है। Pi या Google एक बार जुड़ने के बाद इसी खाते पर रहता है और हटाया नहीं जा सकता।", "ru": "Привязка выполняется один раз. После привязки Pi или Google остаётся на этом аккаунте, и убрать его нельзя.", "pt": "A vinculação é única. Depois que o Pi ou o Google estiver vinculado, ele fica nesta conta e não pode ser removido.", "es": "La vinculación es única. Una vez que Pi o Google esté vinculado, queda en esta cuenta y no se puede quitar."}, "Link your Google account to this one. After that, Sign in with Google opens this account.": {"ar": "اربط حساب Google بهذا الحساب. بعد ذلك، الدخول عبر Google يفتح هذا الحساب.", "it": "Collega il tuo account Google a questo. Dopo, Accedi con Google apre questo account.", "fr": "Liez votre compte Google à celui-ci. Ensuite, Se connecter avec Google ouvre ce compte.", "hi": "अपना Google खाता इस खाते से जोड़ें। इसके बाद, Google से साइन इन इसी खाते को खोलेगा।", "ru": "Привяжите свой аккаунт Google к этому. После этого вход через Google будет открывать этот аккаунт.", "pt": "Vincule sua conta do Google a esta. Depois, Entrar com Google abre esta conta.", "es": "Vincula tu cuenta de Google a esta. Después, Iniciar sesión con Google abre esta cuenta."}, "Sign in to link Google": {"ar": "سجّل الدخول لربط Google", "it": "Accedi per collegare Google", "fr": "Connectez-vous pour lier Google", "hi": "Google जोड़ने के लिए साइन इन करें", "ru": "Войдите, чтобы привязать Google", "pt": "Entre para vincular o Google", "es": "Inicia sesión para vincular Google"}, "Public profile": {"ar": "الملف الشخصي عام", "it": "Profilo pubblico", "fr": "Profil public", "hi": "सार्वजनिक प्रोफ़ाइल", "ru": "Открытый профиль", "pt": "Perfil público", "es": "Perfil público"}, "Anyone signed in sees your name, bio, projects and counts. Turn it off to keep them private.": {"ar": "أي شخص مسجّل الدخول يرى اسمك والنبذة والمشاريع والأرقام. أوقفه إذا أردت أن تبقى خاصة.", "it": "Chiunque abbia fatto l'accesso vede il tuo nome, la bio, i progetti e i numeri. Disattivalo per tenerli privati.", "fr": "Toute personne connectée voit votre nom, votre bio, vos projets et vos chiffres. Désactivez pour les garder privés.", "hi": "साइन इन किया हुआ कोई भी व्यक्ति आपका नाम, परिचय, प्रोजेक्ट और आँकड़े देख सकता है। निजी रखने के लिए इसे बंद करें।", "ru": "Любой вошедший видит ваше имя, био, проекты и счётчики. Выключите, чтобы скрыть их.", "pt": "Qualquer pessoa conectada vê seu nome, sua bio, seus projetos e seus números. Desative para mantê-los privados.", "es": "Cualquiera que haya iniciado sesión ve tu nombre, tu bio, tus proyectos y tus números. Desactívalo para mantenerlos privados."}, "Public profile: ON (tap to make it private)": {"ar": "الملف الشخصي عام: مفعّل (اضغط لجعله خاصًا)", "it": "Profilo pubblico: SÌ (tocca per renderlo privato)", "fr": "Profil public : OUI (touchez pour le rendre privé)", "hi": "सार्वजनिक प्रोफ़ाइल: चालू (निजी करने के लिए दबाएँ)", "ru": "Открытый профиль: ВКЛ (нажмите, чтобы закрыть)", "pt": "Perfil público: SIM (toque para torná-lo privado)", "es": "Perfil público: SÍ (toca para hacerlo privado)"}, "Profile photo": {"ar": "صورة الملف الشخصي", "it": "Foto profilo", "fr": "Photo de profil", "hi": "प्रोफ़ाइल फ़ोटो", "ru": "Фото профиля", "pt": "Foto de perfil", "es": "Foto de perfil"}, "Show your photo, or only your boss avatar.": {"ar": "ورّي صورتك، أو صورة المدير بس.", "it": "Mostra la tua foto, o solo l'avatar del capo.", "fr": "Affichez votre photo, ou seulement l'avatar du patron.", "hi": "अपनी फोटो दिखाएं, या सिर्फ बॉस अवतार.", "ru": "Показывать фото или только аватар босса.", "pt": "Mostre sua foto, ou só o avatar do chefe.", "es": "Muestra tu foto, o solo el avatar del jefe."}, "profile photo": {"ar": "صورة الملف الشخصي", "it": "foto profilo", "fr": "photo de profil", "hi": "प्रोफ़ाइल फ़ोटो", "ru": "фото профиля", "pt": "foto do perfil", "es": "foto de perfil"}, "Photo shown (tap to hide)": {"ar": "الصورة ظاهرة (اضغط للإخفاء)", "it": "Foto visibile (tocca per nascondere)", "fr": "Photo visible (touchez pour masquer)", "hi": "फ़ोटो दिख रही है (छिपाने के लिए दबाएं)", "ru": "Фото видно (нажмите, чтобы скрыть)", "pt": "Foto visível (toque para ocultar)", "es": "Foto visible (toca para ocultar)"}, "Security headers:": {"ar": "هيدرز الأمان:", "it": "Header di sicurezza:", "fr": "En-têtes de sécurité :", "hi": "सिक्योरिटी हेडर:", "ru": "Заголовки безопасности:", "pt": "Cabeçalhos de segurança:", "es": "Cabeceras de seguridad:"}, "botzaar.github.io, via securityheaders.com and SSL Labs. GitHub Pages does not let us set extra security headers, so these are the grades the host gives.": {"ar": "botzaar.github.io، عبر securityheaders.com و SSL Labs. GitHub Pages لا يسمح لنا بإضافة هيدرات أمان إضافية، فهذه الدرجات هي ما يمنحه المضيف.", "it": "botzaar.github.io, tramite securityheaders.com e SSL Labs. GitHub Pages non permette header di sicurezza aggiuntivi, quindi questi sono i voti che dà l'host.", "fr": "botzaar.github.io, via securityheaders.com et SSL Labs. GitHub Pages ne permet pas d'ajouter des en-têtes de sécurité, ce sont donc les notes de l'hébergeur.", "hi": "botzaar.github.io, securityheaders.com और SSL Labs के ज़रिए। GitHub Pages अतिरिक्त सुरक्षा हेडर सेट नहीं करने देता, इसलिए ये होस्ट के दिए ग्रेड हैं।", "ru": "botzaar.github.io, через securityheaders.com и SSL Labs. GitHub Pages не даёт задать дополнительные заголовки безопасности, поэтому это оценки хостинга.", "pt": "botzaar.github.io, via securityheaders.com e SSL Labs. O GitHub Pages não permite cabeçalhos extras, então estas são as notas do host.", "es": "botzaar.github.io, vía securityheaders.com y SSL Labs. GitHub Pages no permite cabeceras de seguridad extra, así que estas son las notas del alojamiento."}, "Members can always find you by @username. Email search is off unless you turn it on.": {"ar": "يستطيع الأعضاء دائمًا العثور عليك باسم المستخدم. البحث بالبريد الإلكتروني مقفل إلا إذا شغّلته.", "it": "I membri possono sempre trovarti con @nomeutente. La ricerca via email resta spenta se non la attivi.", "fr": "Les membres peuvent toujours vous trouver par @nom d'utilisateur. La recherche par e-mail est désactivée tant que vous ne l'activez pas.", "hi": "सदस्य आपको @उपयोगकर्ता नाम से हमेशा ढूँढ सकते हैं। ईमेल खोज तब तक बंद है जब तक आप इसे चालू न करें।", "ru": "Участники всегда могут найти вас по @имени. Поиск по почте выключен, пока вы его не включите.", "pt": "Os membros sempre podem encontrar você pelo @nome de usuário. A busca por e-mail fica desligada se você não ativar.", "es": "Los miembros siempre pueden encontrarte por @usuario. La búsqueda por correo está apagada si no la activas."}, "full email exactly": {"ar": "البريد الإلكتروني كاملًا بالضبط", "it": "email completo esatto", "fr": "email complet exact", "hi": "पूरा ईमेल ठीक वैसा", "ru": "полный email точно", "pt": "email completo exato", "es": "email completo exacto"}, "Let people find me by my email": {"ar": "اجعل الأعضاء يجدونني ببريدي الإلكتروني", "it": "Lascia che mi trovino con la mia email", "fr": "Permettre qu'on me trouve par mon e-mail", "hi": "लोग मुझे मेरे ईमेल से ढूंढ सकें", "ru": "Разрешить находить меня по email", "pt": "Deixar que me encontrem pelo meu e-mail", "es": "Dejar que me encuentren por mi correo"}, "DELETE MY PUBLIC DATA": {"ar": "امسح بياناتي العامة", "it": "ELIMINA I MIEI DATI PUBBLICI", "fr": "SUPPRIMER MES DONNÉES PUBLIQUES", "hi": "मेरा सार्वजनिक डेटा हटाएं", "ru": "УДАЛИТЬ МОИ ПУБЛИЧНЫЕ ДАННЫЕ", "pt": "APAGAR MEUS DADOS PÚBLICOS", "es": "BORRAR MIS DATOS PÚBLICOS"}, "Remove me from Members and delete my public data": {"ar": "شيلني من الأعضاء وامسح بياناتي العامة", "it": "Rimuovimi dai membri ed elimina i miei dati pubblici", "fr": "Me retirer des membres et supprimer mes données publiques", "hi": "मुझे मेंबर्स से हटाएं और मेरा सार्वजनिक डेटा मिटाएं", "ru": "Убрать меня из участников и удалить публичные данные", "pt": "Me remover dos membros e apagar meus dados públicos", "es": "Quitarme de Miembros y borrar mis datos públicos"}, "Choose which office Home shows.": {"ar": "اختر أي مكتب يظهر في الصفحة الرئيسية.", "it": "Scegli quale ufficio mostra la Home.", "fr": "Choisissez le bureau affiché sur l'accueil.", "hi": "चुनें होम पर कौन सा ऑफिस दिखे.", "ru": "Выберите, какой офис показывать на главной.", "pt": "Escolha qual escritório a Home mostra.", "es": "Elige qué oficina muestra Inicio."}, "My edited office": {"ar": "مكتبي بعد التعديل", "it": "Il mio ufficio modificato", "fr": "Mon bureau modifié", "hi": "मेरा बदला हुआ ऑफिस", "ru": "Мой изменённый офис", "pt": "Meu escritório editado", "es": "Mi oficina editada"}, "Language": {"ar": "اللغة", "it": "Lingua", "fr": "Langue", "hi": "भाषा", "ru": "Язык", "pt": "Idioma", "es": "Idioma"}, "Pick the app language.": {"ar": "اختر لغة التطبيق.", "it": "Scegli la lingua dell'app.", "fr": "Choisissez la langue de l'application.", "hi": "ऐप की भाषा चुनें.", "ru": "Выберите язык приложения.", "pt": "Escolha o idioma do aplicativo.", "es": "Elige el idioma de la aplicación."}, "Instinct connection": {"ar": "اتصال Instinct", "it": "Connessione Instinct", "fr": "Connexion Instinct", "hi": "Instinct कनेक्शन", "ru": "Подключение Instinct", "pt": "Conexão do Instinct", "es": "Conexión de Instinct"}, "bot name, task text, state (working, waiting, sleeping), progress, done, time": {"ar": "اسم البوت، نص المهمة، الحالة (يعمل، بانتظار، نائم)، التقدم، ما أُنجز، الوقت", "it": "nome del bot, testo dell'attività, stato (al lavoro, in attesa, dorme), avanzamento, fatto, ora", "fr": "nom du bot, texte de la tâche, état (au travail, en attente, endormi), avancement, terminé, heure", "hi": "बॉट का नाम, काम का पाठ, स्थिति (काम कर रहा है, प्रतीक्षा में, सो रहा है), प्रगति, पूरा, समय", "ru": "имя бота, текст задачи, состояние (работает, ожидает, спит), прогресс, готово, время", "pt": "nome do bot, texto da tarefa, estado (trabalhando, aguardando, dormindo), progresso, feito, hora", "es": "nombre del bot, texto de la tarea, estado (trabajando, en espera, durmiendo), avance, hecho, hora"}, "FREE": {"ar": "مجاني", "it": "GRATIS", "fr": "GRATUIT", "hi": "मुफ़्त", "ru": "БЕСПЛАТНО", "pt": "GRÁTIS", "es": "GRATIS"}, "Not signed in. New here? Google creates your account automatically the first time you sign in.": {"ar": "غير مسجّل الدخول. أول مرة؟ يُنشئ Google حسابك تلقائيًا عند تسجيل الدخول.", "it": "Non hai effettuato l'accesso. Nuovo qui? Google crea il tuo account automaticamente al primo accesso.", "fr": "Vous n'êtes pas connecté. Nouveau ici ? Google crée votre compte automatiquement à la première connexion.", "hi": "साइन इन नहीं हैं। नए हैं? पहली बार साइन इन करने पर Google आपका अकाउंट अपने आप बनाता है।", "ru": "Вы не вошли. Впервые здесь? Google создаст аккаунт автоматически при первом входе.", "pt": "Você não está conectado. É novo aqui? O Google cria sua conta automaticamente na primeira vez que você entrar.", "es": "No has iniciado sesión. ¿Eres nuevo? Google crea tu cuenta automáticamente la primera vez que inicias sesión."}, "ACCOUNT": {"ar": "الحساب", "fr": "COMPTE", "hi": "अकाउंट", "ru": "АККАУНТ", "pt": "CONTA", "es": "CUENTA"}, "Sign out": {"ar": "تسجيل الخروج", "it": "Esci", "fr": "Se déconnecter", "hi": "साइन आउट", "ru": "Выйти", "pt": "Sair", "es": "Cerrar sesión"}, "Members": {"ar": "الأعضاء", "it": "Membri", "fr": "Membres", "hi": "सदस्य", "ru": "Участники", "pt": "Membros", "es": "Miembros"}, "Type a username, project or email to search.": {"ar": "اكتب اسم مستخدم أو مشروعًا أو بريدًا للبحث.", "it": "Scrivi un username, progetto o email per cercare.", "fr": "Saisissez un nom d'utilisateur, projet ou e-mail.", "hi": "खोजने के लिए यूज़रनेम, प्रोजेक्ट या ईमेल लिखें।", "ru": "Введите имя пользователя, проект или email.", "pt": "Digite um usuário, projeto ou e-mail para buscar.", "es": "Escribe un usuario, proyecto o correo para buscar."}, "Notifications": {"ar": "الإشعارات"}, "STEP 5 OF 5.": {"ar": "الخطوة ٥ من ٥."}, "Step 5 of 5": {"ar": "خطوة 5 من 5", "it": "Passo 5 di 5", "fr": "Étape 5 sur 5", "hi": "स्टेप 5, 5 में से", "ru": "Шаг 5 из 5", "pt": "Passo 5 de 5", "es": "Paso 5 de 5"}, "Choose your username and avatar": {"ar": "اختار اسم المستخدم وصورته", "it": "Scegli nome utente e avatar", "fr": "Choisissez le pseudo et l'avatar", "hi": "अपना यूज़रनेम और अवतार चुनें", "ru": "Выберите ник и аватар", "pt": "Escolha o usuário e o avatar", "es": "Elige el usuario y el avatar"}, "Pick a username and your Botzaar name (the name people see in the app). Username: lowercase letters, numbers and underscore, 3 to 20 characters.": {"ar": "اختر اسم مستخدم واسمك في بوتزار (الاسم الذي يراه الناس في التطبيق). اسم المستخدم: حروف إنجليزية صغيرة وأرقام وشرطة سفلية، من ٣ إلى ٢٠ حرفًا."}, "Username": {"ar": "اسم المستخدم"}, "3 to 20 characters. Letters, numbers and underscore only.": {"ar": "من ٣ إلى ٢٠ حرفًا. حروف وأرقام وشرطة سفلية فقط."}, "Botzaar name": {"ar": "الاسم في بوتزار"}, "Your avatar": {"ar": "صورتك الرمزية", "it": "Il tuo avatar", "fr": "Votre avatar", "hi": "आपका अवतार", "ru": "Ваш аватар", "pt": "Seu avatar", "es": "Tu avatar"}, "(pick one)": {"ar": "(اختر واحدة)"}, "Pick one avatar to continue.": {"ar": "اختر صورة رمزية للمتابعة."}, "Boy boss": {"ar": "مدير (ولد)", "it": "Capo (ragazzo)", "fr": "Patron (homme)", "hi": "बॉस (लड़का)", "ru": "Босс (парень)", "pt": "Chefe (menino)", "es": "Jefe (chico)"}, "Girl boss": {"ar": "مديرة (بنت)", "it": "Capo (ragazza)", "fr": "Patronne (femme)", "hi": "बॉस (लड़की)", "ru": "Босс (девушка)", "pt": "Chefe (menina)", "es": "Jefa (chica)"}, "Enter office": {"ar": "ادخل المكتب"}, "Back": {"ar": "رجوع", "it": "Indietro", "fr": "Retour", "hi": "वापस", "ru": "Назад", "pt": "Voltar", "es": "Atrás"}, "Your username is shown on your profile as @username. Other signed-in members can find you by it in Members search.": {"ar": "يظهر اسم المستخدم في ملفك على هيئة @username. ويستطيع الأعضاء المسجّلون إيجادك به في بحث الأعضاء."}, "Timeline": {"ar": "الخط الزمني", "fr": "Fil d'actualité", "hi": "टाइमलाइन", "ru": "Лента", "pt": "Linha do tempo", "es": "Cronología"}, "Publish": {"ar": "نشر", "it": "Pubblica", "fr": "Publier", "hi": "प्रकाशित करें", "ru": "Опубликовать", "pt": "Publicar", "es": "Publicar"}, "Find": {"ar": "بحث", "it": "Trova", "fr": "Trouver", "hi": "खोजें", "ru": "Найти", "pt": "Buscar", "es": "Buscar"}, "Private posts and projects never appear here.": {"ar": "المنشورات والمشاريع الخاصة لا تظهر هنا أبدًا.", "it": "I post e progetti privati non appaiono mai qui.", "fr": "Les posts et projets privés n'apparaissent jamais ici.", "hi": "निजी पोस्ट और प्रोजेक्ट यहां कभी नहीं दिखते।", "ru": "Приватные посты и проекты здесь не показываются.", "pt": "Posts e projetos privados nunca aparecem aqui.", "es": "Las publicaciones y proyectos privados nunca aparecen aquí."}, "New post": {"ar": "منشور جديد", "it": "Nuovo post", "fr": "Nouveau post", "hi": "नई पोस्ट", "ru": "Новый пост", "pt": "Nova publicação", "es": "Nueva publicación"}, "What members see": {"ar": "ما يراه الأعضاء", "it": "Cosa vedono i membri", "fr": "Ce que voient les membres", "hi": "सदस्य क्या देखते हैं", "ru": "Что видят участники", "pt": "O que os membros veem", "es": "Lo que ven los miembros"}, "Save photo": {"ar": "حفظ الصورة", "it": "Salva foto", "fr": "Enregistrer la photo", "hi": "फ़ोटो सहेजें", "ru": "Сохранить фото", "pt": "Salvar foto", "es": "Guardar foto"}, "Your bot office": {"ar": "مكتب البوتات", "it": "Il tuo ufficio di bot", "fr": "Votre bureau de bots", "hi": "आपका बॉट ऑफिस", "ru": "Ваш офис ботов", "pt": "Seu escritório de bots", "es": "Tu oficina de bots"}, "Sign in to open your office.": {"ar": "سجّل الدخول لفتح مكتبك.", "it": "Accedi per aprire il tuo ufficio.", "fr": "Connectez-vous pour ouvrir votre bureau.", "hi": "अपना ऑफिस खोलने के लिए साइन इन करें।", "ru": "Войдите, чтобы открыть свой офис.", "pt": "Entre para abrir seu escritório.", "es": "Inicia sesión para abrir tu oficina."}, "Email": {"ar": "البريد الإلكتروني", "fr": "E-mail", "hi": "ईमेल", "pt": "E-mail", "es": "Correo"}, "Password": {"ar": "كلمة المرور", "fr": "Mot de passe", "hi": "पासवर्ड", "ru": "Пароль", "pt": "Senha", "es": "Contraseña"}, "New here? The same button creates your account. Your password stays with the sign-in service; Botzaar never sees it.": {"ar": "أول مرة هنا؟ الزر نفسه ينشئ حسابك. كلمة المرور تبقى مع خدمة تسجيل الدخول، وBotzaar لا يراها أبدًا.", "it": "Prima volta qui? Lo stesso pulsante crea il tuo account. La password resta con il servizio di accesso; Botzaar non la vede mai.", "fr": "Première visite ? Le même bouton crée votre compte. Votre mot de passe reste chez le service de connexion ; Botzaar ne le voit jamais.", "hi": "पहली बार आए हैं? वही बटन आपका खाता बनाता है। आपका पासवर्ड साइन-इन सेवा के पास रहता है; Botzaar उसे कभी नहीं देखता।", "ru": "Впервые здесь? Та же кнопка создаст аккаунт. Ваш пароль хранится у сервиса входа; Botzaar его никогда не видит.", "pt": "Primeira vez aqui? O mesmo botão cria sua conta. Sua senha fica com o serviço de login; o Botzaar nunca a vê.", "es": "¿Primera vez? El mismo botón crea tu cuenta. Tu contraseña se queda con el servicio de acceso; Botzaar nunca la ve."}};
  /* 2132: the step-5 availability lines, in the same ten languages as the rest of the layer. */
  var FX_AVAIL = {
    'That username is free.': {'ar': 'اسم المستخدم هذا متاح.', 'it': 'Quel nome utente è disponibile.', 'fr': "Ce nom d'utilisateur est libre.", 'zh': '该用户名可用。', 'ko': '사용할 수 있는 사용자 이름입니다.', 'hi': 'यह उपयोगकर्ता नाम उपलब्ध है।', 'ru': 'Это имя пользователя свободно.', 'pt': 'Esse nome de usuário está livre.', 'es': 'Ese nombre de usuario está disponible.'},
    'That username is taken. Try another.': {'ar': 'اسم المستخدم هذا محجوز. جرّب غيره.', 'it': 'Quel nome utente è già in uso. Provane un altro.', 'fr': "Ce nom d'utilisateur est déjà pris. Essayez-en un autre.", 'zh': '该用户名已被占用。请换一个。', 'ko': '이미 사용 중인 사용자 이름입니다. 다른 이름을 사용하세요.', 'hi': 'यह उपयोगकर्ता नाम पहले से लिया जा चुका है। दूसरा चुनें।', 'ru': 'Это имя пользователя занято. Попробуйте другое.', 'pt': 'Esse nome de usuário já está em uso. Tente outro.', 'es': 'Ese nombre de usuario ya está ocupado. Prueba otro.'},
    'A username can only contain letters.': {'ar': 'اسم المستخدم يحتوي على حروف فقط.', 'it': 'Il nome utente può contenere solo lettere.', 'fr': "Le nom d'utilisateur ne peut contenir que des lettres.", 'zh': '用户名只能包含字母。', 'ko': '사용자 이름에는 문자만 쓸 수 있습니다.', 'hi': 'उपयोगकर्ता नाम में केवल अक्षर हो सकते हैं।', 'ru': 'Имя пользователя может содержать только буквы.', 'pt': 'O nome de usuário só pode ter letras.', 'es': 'El nombre de usuario solo puede tener letras.'},
    'A username needs at least 3 letters.': {'ar': 'اسم المستخدم يحتاج ٣ أحرف على الأقل.', 'it': 'Il nome utente richiede almeno 3 lettere.', 'fr': "Le nom d'utilisateur doit contenir au moins 3 lettres.", 'zh': '用户名至少需要 3 个字母。', 'ko': '사용자 이름은 3자 이상이어야 합니다.', 'hi': 'उपयोगकर्ता नाम में कम से कम 3 अक्षर चाहिए।', 'ru': 'Имя пользователя должно быть не короче 3 букв.', 'pt': 'O nome de usuário precisa de pelo menos 3 letras.', 'es': 'El nombre de usuario necesita al menos 3 letras.'},
    'A username can have 20 letters at most.': {'ar': 'اسم المستخدم ٢٠ حرفًا كحد أقصى.', 'it': 'Il nome utente può avere al massimo 20 lettere.', 'fr': "Le nom d'utilisateur peut avoir 20 lettres au maximum.", 'zh': '用户名最多 20 个字母。', 'ko': '사용자 이름은 최대 20자까지 가능합니다.', 'hi': 'उपयोगकर्ता नाम में अधिकतम 20 अक्षर हो सकते हैं।', 'ru': 'Имя пользователя может содержать не более 20 букв.', 'pt': 'O nome de usuário pode ter no máximo 20 letras.', 'es': 'El nombre de usuario puede tener 20 letras como máximo.'},
    'We cannot check that username right now. Try again in a moment.': {'ar': 'لا يمكننا التحقق من اسم المستخدم الآن. حاول بعد قليل.', 'it': 'Non possiamo controllare quel nome utente adesso. Riprova tra poco.', 'fr': "Impossible de vérifier ce nom d'utilisateur maintenant. Réessayez dans un instant.", 'zh': '现在无法检查该用户名。请稍后再试。', 'ko': '지금은 사용자 이름을 확인할 수 없습니다. 잠시 후 다시 시도하세요.', 'hi': 'अभी यह उपयोगकर्ता नाम जाँचा नहीं जा सकता। थोड़ी देर बाद फिर कोशिश करें।', 'ru': 'Сейчас не удаётся проверить это имя пользователя. Попробуйте через минуту.', 'pt': 'Não é possível verificar esse nome de usuário agora. Tente de novo em instantes.', 'es': 'No podemos comprobar ese nombre de usuario ahora. Inténtalo en un momento.'}
  };
  for (var _fa in FX_AVAIL) FX_DICT[_fa] = FX_AVAIL[_fa];
  var FX_MINE = {"Generate a key": {"ar": "أنشئ مفتاحًا", "it": "Genera una chiave", "fr": "Générer une clé", "zh": "生成密钥", "ko": "키 생성하기", "hi": "कुंजी बनाएँ", "ru": "Создать ключ", "pt": "Gerar uma chave", "es": "Generar una clave"},
    "Generate again": {"ar": "أنشئ مفتاحًا آخر", "it": "Genera di nuovo", "fr": "Générer à nouveau", "zh": "重新生成", "ko": "다시 생성", "hi": "फिर से बनाएँ", "ru": "Создать снова", "pt": "Gerar de novo", "es": "Generar de nuevo"},
    "Pick the assistant you use to continue.": {"ar": "اختر المساعد الذي تستخدمه للمتابعة.", "it": "Scegli l'assistente che usi per continuare.", "fr": "Choisissez l'assistant que vous utilisez pour continuer.", "zh": "选择你使用的助手以继续。", "ko": "계속하려면 사용하는 어시스턴트를 고르세요.", "hi": "जारी रखने के लिए अपना असिस्टेंट चुनें।", "ru": "Выберите ассистента, которым пользуетесь, чтобы продолжить.", "pt": "Escolha o assistente que você usa para continuar.", "es": "Elige el asistente que usas para continuar."},
    "Tick the box to continue.": {"ar": "ضع علامة في المربع للمتابعة.", "it": "Spunta la casella per continuare.", "fr": "Cochez la case pour continuer.", "zh": "勾选方框以继续。", "ko": "계속하려면 체크박스를 선택하세요.", "hi": "जारी रखने के लिए बॉक्स पर टिक करें।", "ru": "Отметьте поле, чтобы продолжить.", "pt": "Marque a caixa para continuar.", "es": "Marca la casilla para continuar."},
    "Copy the message to continue.": {"ar": "انسخ الرسالة للمتابعة.", "it": "Copia il messaggio per continuare.", "fr": "Copiez le message pour continuer.", "zh": "复制消息以继续。", "ko": "계속하려면 메시지를 복사하세요.", "hi": "जारी रखने के लिए संदेश कॉपी करें।", "ru": "Скопируйте сообщение, чтобы продолжить.", "pt": "Copie a mensagem para continuar.", "es": "Copia el mensaje para continuar."},
    "A username, 3 to 20 letters.": {"ar": "اسم مستخدم من ٣ إلى ٢٠ حرفًا.", "it": "Un nome utente, da 3 a 20 lettere.", "fr": "Un nom d'utilisateur, de 3 à 20 lettres.", "zh": "用户名，3 到 20 个字母。", "ko": "사용자 이름, 3~20자.", "hi": "उपयोगकर्ता नाम, 3 से 20 अक्षर।", "ru": "Имя пользователя, от 3 до 20 букв.", "pt": "Um nome de usuário, de 3 a 20 letras.", "es": "Un nombre de usuario, de 3 a 20 letras."},
    "Add your Botzaar name to continue.": {"ar": "أضف اسم بوتزار للمتابعة.", "it": "Aggiungi il tuo nome Botzaar per continuare.", "fr": "Ajoutez votre nom Botzaar pour continuer.", "zh": "添加你的 Botzaar 名称以继续。", "ko": "계속하려면 Botzaar 이름을 추가하세요.", "hi": "जारी रखने के लिए अपना Botzaar नाम जोड़ें।", "ru": "Добавьте имя Botzaar, чтобы продолжить.", "pt": "Adicione seu nome Botzaar para continuar.", "es": "Añade tu nombre de Botzaar para continuar."},
    "Choose your avatar to continue.": {"ar": "اختر صورتك الرمزية للمتابعة.", "it": "Scegli il tuo avatar per continuare.", "fr": "Choisissez votre avatar pour continuer.", "zh": "选择你的头像以继续。", "ko": "계속하려면 아바타를 고르세요.", "hi": "जारी रखने के लिए अपना अवतार चुनें।", "ru": "Выберите аватар, чтобы продолжить.", "pt": "Escolha seu avatar para continuar.", "es": "Elige tu avatar para continuar."},
    "Sign in with email": {"ar": "الدخول بالبريد", "it": "Accedi con email", "fr": "Se connecter par e-mail", "zh": "使用邮箱登录", "ko": "이메일로 로그인", "hi": "ईमेल से साइन इन करें", "ru": "Войти по email", "pt": "Entrar com email", "es": "Iniciar sesión con email"}, "One account per office. Signing in again later brings you back to this one.": {"ar": "حساب واحد لكل مكتب. تسجيل الدخول لاحقًا يعيدك إلى هذا المكتب.", "it": "Un account per ufficio. Accedendo più tardi torni a questo.", "fr": "Un compte par bureau. En vous reconnectant plus tard, vous revenez à celui-ci.", "zh": "每个办公室一个账户。之后登录会回到这个办公室。", "ko": "사무실당 계정 하나. 나중에 로그인하면 이 사무실로 돌아옵니다.", "hi": "प्रति ऑफ़िस एक खाता। बाद में साइन इन करने पर आप इसी पर लौटेंगे।", "ru": "Один аккаунт на офис. При повторном входе вы вернётесь в этот офис.", "pt": "Uma conta por escritório. Ao entrar mais tarde, você volta para este.", "es": "Una cuenta por oficina. Al volver a entrar, regresas a esta."}, "I don’t use an assistant yet": {"ar": "لا أستخدم مساعدًا بعد", "it": "Non uso ancora un assistente", "fr": "Je n'utilise pas encore d'assistant", "zh": "我还没用助手", "ko": "아직 어시스턴트를 쓰지 않습니다", "hi": "मैं अभी कोई असिस्टेंट नहीं इस्तेमाल करता", "ru": "Я пока не использую ассистента", "pt": "Ainda não uso um assistente", "es": "Todavía no uso un asistente"}};
  /* 2131: the layer's own ten-language tables, reachable from the page so the sign-up pages can be
     translated from the same words the layer already carries - no second table of translations. */
  try { window.__bzFxDicts = { dict: FX_DICT, mine: FX_MINE, lang: function () { return FX_L; } }; } catch (e) {}
  function fxT(s) {
    try {
      var m = FX_MINE[s]; if (m && m[FX_L]) return m[FX_L];
      var d = FX_DICT[s]; if (d && d[FX_L]) return d[FX_L];
      /* 2132: a line the layer draws but its own tables never carried. The app's own words for it
         are already translated, so use those instead of painting English first and fixing it later. */
      try { if (FX_L === 'ar' && ARX[s]) return ARX[s]; } catch (e) {}
      var ap = window.__bzI18N && window.__bzI18N.D && window.__bzI18N.D[FX_L];
      if (ap && ap[s]) return ap[s];
    } catch (e) {}
    return s;
  }
  /* Step 1's sub-line in another language: the File's own "Step 1 of 5." plus the app's own sentence. */
  function fxS1Sub() {
    if (FX_L === 'en') return 'Step 1 of 5. New here? The same button creates your account.';
    var a = fxT('Step 1 of 5.'), b = fxT('New here? The same button creates your account. Your password stays with the sign-in service; Botzaar never sees it.');
    return (a + ' ' + b).trim();
  }

  var FX_CAIRO = 'data:font/woff2;base64,d09GMgABAAAAAHf4ABMAAAABRqAAAHeGAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAGooWG7oYHJFGP0hWQVKJGwZgP1NUQVSBJicuAIoiL2QRCAqBvWyBoRgLhhQAMIKhGAE2AiQDjCQEIAWFbgelYFvsM3ECN3ck1Fp6s+qKcb+bF1XAjj3idhIKGclwclx3O4jKz84By/7//6ykMmSmVdO0wIC5XT2IoLIqUUTr4+CkQEgNgkhDpy8bRtNOzL4PQX3J7iErmlhxjiiNoiFbqryI7kUagh6DidOW5ZNkpg37RkjP4QRNAxEgAmGjMwmBogiBZhMBosQjsRDnus5Wy9R0Se+YCBvhnBW2zBFBvI8GYZCDo+OeydnC/GF4PHZHbtQj6fHp6SzexFXh8VNvT8Ro0ZxrSj1AXco927s6v+Y08TvM74Mr75u5//vaCCN8t1Oo6YShw4Vaa60UdOoGfzWIYeP1+iPDXaNlDvN54bweJV9lEeBOD5EiQ/vwH+HU3p+VZIjTpMQqELuHhDvJEUFKcIion+fr9ue+N5s3YwwGY+xjMNYkDdkak7WviepLy5dKmzYq0j4bpqwhjHxJm7VsSVo2SaK0Se1f2qTlN9plDNJZVTItAM3dEgwusMgyyTCWTCADSTK3CWb27p6DhDCiEABSIIzYP4+b9tJ2c05MnXLmUrntroiHYAGSHxdEK+tfOj+fZEAdIQYQpweuUHYQy3SZK9OGO8ID/Adof6NWC6jdhS+cPvl2ZtUsl4P+BB4kDbEQFBTMQnhp0v9Pa9bfZ/VKutppRbxDIOodHReyk5VRY0SrumGM/SPqrJAh5ic/vhPEIkAEbbTby69/p/7deD3u7PGVohhQKTEJwkraB0T+lf+KiPZzKcDb/YIcAo6TUUCRppZR459/D/bu3wosH3KgaQYBSmfD86f22hVZOwWufvBj/eArP27gIgVvhVJt1117AntCt5MwHNx5U1eVQDR9xijLpSVb91h/uZNFuuTp+P0Z+0oEIxXVVuqnJ/nd8HZ+vUAD82cSfy3IpnAVLM9NcVWBprjrXIGZFQbdHXfQiOyBcwLzMvJRJr/IIwAB3Vy699ASoSEG059/Pwyi//831d723hkMOID0veRyA7QR3DVtaH+SHFuQ4KYv51z+ohq8GXAwGIJEojQAFMCF5AUprQWS0vmQNuHNgOAgkKISFX/Uj5J+0O5PYShtgMQNlPTDBocQq6y/DjmVuZdd/fKXdmd3v3RTuKhS19tV56L8RW/nyqWP4flaKyMX/ts96joXpycRioSKcZeehqN/3OEjFQCa3gnMJuwIhYlw5H+pmi0eHnDmXob+4BIvUetwIRad2pJYkBaBxUpHUBnCJUqXqFOiU65CKlu7yqlzUbt1UXnMw+eN26MtxTF0bTgcadClH2PsMgql/52mVLovvSgnZU1Udy6ATriQ+L7k+7eUsSZrN4vsLL/AogIECv9ly9CvhWA2J1+WKYUBGbdlDdnWU06p+E703++xu3Z4mBBEEEIYIYQxxqQhpOu2f/yMpf5INPZKZ7rPLnc567dGEV6UeAAiUWto18PvbaveT5ARGLG0oUUIVkibnndPMIinO+QiZKPi+0mPwHUHoAOwboEd0e/c1UdfYkVrHikm0rvSNiXOpPgslIajDh4RvAtRYSXjc04TU02EmoJOEpC+SgCDREf2gYZybGk3Obes27xbzog1Nhp4+F0RHCwGwR5uDGme2hBPClIP8lZhWFHVSWoC1sFuOk/7+xBw/ALEX3GjaJtIalWywzw5NpmzESh4NAYdEvoQhgwhjGxFscMXYa2yGIuxmDAvPls8o1YqNSd45bggMIA1gBoIs+biASERMaVvbZqqmrqGJqKjp29oZGxiak5OQSktBKE5gsKi4lS6tq5BFGDnRQLsuMCLgFWAbmhgYAAqvP1tFazedCgS3sPs/6j0oZtaaC0ERkJgIECDf2Uq9J0wcBecaIOhNkhbBAOL4eASeL0Mfn0H/Q9C9UGM74CPH4HII6A+gnl3wl+Pw/jTkHoO0PMgPQ+jL8DTr8Czr8DkK/DV61B9HXJvwjNvwbtvwdvvwuh78OZ7kHkPnv4I8I/hj08g9wmMfo45+ucTv2hvFC1SYnEbAAwA6N0jMjjyw7H8ifTJyMnEqfQZ0wXP5ewVx3Xbdf+t1K3CbfPtyF3TR7nObdfnd0t6rF5kejfcg1dF1X1/S//kWnCg44P9QYFG6CHERTAyMD6mlelj9WwH28mW2EFezev4nMARRaJBAoNoMElukjHZL3fJU4pFGVCFqltL6g16iw7pEt2lR/WMfqLBNURG2dSYVstpeS2ftd322iFH7ASdHS7pFtxRb+NHE0/vneBUf106tMunvT4d+Ongz7XIpP+m/Ldl9eHIveaE1ZTV7NW21R1Eb3RCuabcVd5GVpNdlPVs2vOJz2/lmRP5E++6y19sfRlES9FKdPcrkOVYPTbtTT5RSlQTq95NfXdZJrZEeu+HnBEGOk6GQdOrETfNY/GCzFabl1m+l88tnideuvPvnYt2jSwxKiVp3a64Xcm7ryxtXjpSBfrAspH6d6a/7GtVtwUi0VgUjy4+tHetd+sMrAPGj603tCGy7wQ9AlaYbso1N5sntOwT/yO+BK+huFNxTl2nwR/cz5hRt/DbVZevuenK8668BRgAgAAdqkmO158ka9NDOSDAtsH/AAAEEQEIAGSIQA6+ShBleO7cVDLg76e0q2BDAgAwPBAAwIDTjqgHvxx1T75ZhftTyOkbsxu8/VVd5Va29DVIkCWV5Enyt04EpeevPZec1r6sFphQYIEgQCBboiUgjcLALAaiK9qiKkpCFamxMmIiLLxDEJygwQ94ywBdtFFFCSpSWUkMYXiDs0GxbxkEiIxfgEChBt5Kuh2kQi9R81tFY51i03eIbJ3seW85aTpFD9+O0EiK3xZSdZJ930JHWOVTsQYGQlOL3lJG6l0aeWvCVS4FXK9LNfC2c47erLr3YuDmmX2hrkg/lBCJ6/uNdJ3jjLeBlHijdzoda+l/O2mv7XXkfUKpzlfOO8h2vdOZH04xEU0NfWh0qhONS6zUvk77SAoRjuvHZ2kEBkB8uR/w9gHg+T/jfSzFNTgE22EyuiALJiv373gRD+I6nId9sA1WcxM316d45b7rZ/uE3j3ppyfUg2MwgqPg8k8j4ChFpJPCcqIJQYg9xv1sFp0mDOw3VPKMU8G55v8JU5OuTxLhiV08r+0V/BMmMbxGnz3+o/sevq2Xxu82KeRSPanNgi9o17Fv3HTwWvN4KvMa9jwkAJhclbGIIsweSxl/ggcxBeTDbbrePPL/HhDQoMJkFjCgkn0GENw3ljdQ9yX04Swqv0hFnUMNUTk1ByiDlAHK4VN79zdRtlImKAEKq6aOAmiRTy9oXrCBfczeZC+xR80J5miz2OzNptIxsA3f4uPwTsRiOkRwgQdmjyqyBz+HL+FWRCIEHpgEpwcKm0D/xLGFX/8jR+S8FhXSbddUkiRzuqeWIzJFkeAMdgz7F/oefYrs8JoRqCQfOamYE4MBAeBoOp4HIgAI3kJXIRoC8CPo6LwgInPpzQ10zzP2AZvYilcR7BVAYBvrEneFS9A6xDtgjSHCtMDHf0D2VOX8vGPYAgQ4uT4o+o211hbbaNLq1OJ6RYBscK1lIsql8oPAfmXIVJ/ZHQEMCDJWfXj3QuDkZVKqh6Fg0GuH1khPYkUyf50jsVdZOZODFyVFr7Cknh17Gsq6vi58HFYdI38p8YSoWicXPHSsbsIffWApDyIJSh+D9v54yhtnd0bAfiQZY574blNCSlLCsniUs/OsF45Ho2M597UTs2emXpdynfOYF9jNsvLxzm/tXGTPMWuUaadRNVJb1qN8qHZ36C6E3PfdRib5KZ0uYxrK0vtRjfa+O7Pmkds9mBVIGofb77OPwjePjOO7G1fzujfE6xzUTl6AvA/48gWkDjfiz2Hd4Pv47aRLd50BrS9bOyP2aBuP0xCqe7laXyaHqrNtHKdcWV90GeW3eSDoO70SDAGW/Z7ziC929MK6R0T5oqfb9/fHlQWnlj8EYMaWyscZPoLyuHkZfClybkkgmn+zlHRuGAEQ8MdQ6+41OnS6Zm6O5Ta5sWxtU4fpIKJ65H91A0GNb2edhmP3RPe3i3Tqnm5MZetyZ0DTJdedSc89GU3IqEj2VdxdCX3v8uF8q/uKpiW73Sjv3Tg3ne1tOWs60fqVeEb+MTq2fkC12+rB56hqqvMxc1jPO5+xBOymZ9vZ0QFf1zT3JuN8i2flXptjrSx5HRJexxwyHjthfdZ1yh06PFi5Ig5U7bPbOXtNAa5jdUmn1qL6Qq+rI/Xs2fg6WHsaQdqMjivr4bqgwNgekmroSoWWn6zgnk09XYLV0IU1kXTnz8yw+tV0+w12za9LcDdT1Q0HYmx/q/m3PG3gKO6aJRynkhJIIukdD8lqyuVp0JsUdTjWcJ5KpQsrRbffmhBlXYxxbwSlA8v5GVlWbnnUz5hdWaO6CnDFqXD3RojGI+kJTASTVTugWf7FLdXvDlz1TQkMeZeKWx43IyUHDz87v/xnooHTJIANxjhYT/sBcIVXYeIl/atvz/PjPVikjZKYFTI4Fnave5b1hg1RpXLYpY2czJEi3FXExQBs+oapd+HBm1e17VPoqtED3O6k7s1aj6u29kQYNqaJnkF5ilcDVRufoR6/tcMdduXCEdHU4PCDc2zHICetKXCRRl9XRBYEa8D55HVs74Tls9F2NnCWWLGElhcuIQYxxNeuFYSd5mBICIKAr5TVeJL5pCdOsM2FVZ7MdV5yQD4hNu81Rjk/wqDfMOpiykxys+g3cQ5+HVZzgsHZOTKfzM7ZuoRHpXMWSfpsDVMkbkaKaAolbtqLaJq315yB48TY8XqmXzM8OmckpPWok7IZKVlHnaTMyGx5XxZZVz4HPwlTZ/wtwOjUUQwfHh6PUvS6SSEt43BYCiXWSewIC70heMAZNNo4KeRjfyY3e0fWjkHWgIGU9j2ytSdmcRhk0RhISBeKS+cJpwt7TAx+RBtvH9uzdrOdby2tplW0IpAFOVKrlS0WImlBmQ8G4t6CMnsMxLwFTTAo3w7UERlsQXKndklTrZT8Kn8WWIPoSlTdMcGtpCZ5tAzLvdIt7aVBSssekU5hL5HnHGNH3RRt31niSnQJKX7FpZgXCukbPiVfZF9ezJosPanMgxSJ1fyMzCuiFGob6dJI3nRZMUgsHcB/RIPuwWU0TVYeY87vW+5BXqVOIbqaaenlSxxhP7vYvHiMV2hMX8DZdjTKPvphPkZ/7LB5F+1IFUUsP+rQ6VBG+7TztHltxn0VcUIaUo8Qs5tAFhpuiXwFWXYjw6k7C+zV7oSLtdbGMIkO+6FZF6xvJYnfc5Ga/x/DZ/YapVPQ+XjVwWVNXQQITK3XBvLmIT+pIdZd+NSl4aqEKxUXWHOu9UtDNWU79Y0jt1puGX+JAmphvqV/ZWtAX+mAj4gOG3NbUceTy/0ZYxR6KvMb9S3WxRPeuNN30l5chF150ccW5Kr5tc+KWwIXcxNSqbLg4/hahbUASc0Lbj9Y8f+5ToqdQmSf7Tpay7XVlll+8rqcV05XeMp3Vll3EGQ6oGqN1WfRwB3kI498FGFNenfah4/f8BoKNFS6ffnSvQNRlXcFiQPtiSMYPMZZL1MI6QU/7qoFa/sMiEAzBTGfkrwilWVsNRdtH3ejhQuZGUFU+QtPmcCGbObq3LdrKm31uad47DA62JlMPGArMnz/U3JzBB151VaZ6XgwHOo3enQgecn+kXQQQDbbF4nTmeltvptUFct1qGlZ3jNrwJ472zik+Flu6bCT762rYSnr2eYVGMl0UyXDPG7osl8+cqFZici+/QXORODlybLi7YUwXR1kpbo3hNIo03pp7jAxSFW1AR5Rde50Dak1upVEyyFxcUFAtDBa4RZtiLredBtaToaoJyVSZkTqBQ8rCgtvbl+yXom1sji22AAJHC6iACKqfTcVfjBn51YNIQ7PBTkr3uG0H9v7sHSHMCmB7+42yRE0eH8bekASRj/q1EvcDnA/TFns9C4XHNbEHjhF7s1A4eTpG1Vqh4XFWtpudcazj6V+QqnW3pfxOiVEAfHEby3Ne59GgODdPDvQwjAnoX7oq1A7k4Qouee9fj8E00GUsz0rUxJPPQqP4Mi8hq4BmHRqO0G5tfhXYbyUlfDw7N0jQfL7eTIkcfKj/RrC6QFLyccGlIldLuskWpYwe/Qbu8WcmadtzdbdU7WwlswIyxhbLxrfG3bwXNGQ21fvppiyqCg0mV+J5ycpSpkD8mfJL16koA2yZn3AIatXJ5t1XjCY4VzJZGuBK5p24l6BS2M7xTN8VIJDZGDWVCU1gaX5USdnxp3vtcEMwXAqhAolSfYL2mOzlcA5G1jtBBvWGTfx4gZMXqSh/slWEN4GiqJiHp2PD+AGP2aMDP8mjnFeydW1Urijuc4hCnqb/oF7YDD9q6eiBl04mCl/8aJYiuJknp4ZxsKvMkiP/QhkUu+zkrED7E2QdRUsRRUugwqHYAm2gvjhSMC6rB7lhn5E6cXoRUAP0s6StXmowBnZMSsSsA3WgQ8Gnu0E8P8BvndvFu9hxV3PvwScDRHz+RZ4p5u9BThfhruZiHvQGp9hX1zGGvgg/fUsfO8wV+tJ9ICCNwbB89AqECCgJy6jVT5AtJ4Dy+Gyrd6FNZ0tNNpZCqfDtc4j8yx7FSBgSz2H1TnwnhALbagzk9YBe+Lz0Aeq7DSF0iVrxQq07DF1E58gWcOVEwr2x3C1Rf1spXIhv5svb9IuzmTBWtrs3jk83bBnnV+/2BKLd/ZJXqZ5lcTSkhgwqROHh5JT+3I7Ktwd+45g1yU5Clw63BIHXsHsyiA/0Caw+9c326NNph1NJi1rGDQQNLCHeZ8/lCUEBgB6jHcLA5F3gz4SCVTv+lbxjp+zjSLeE0CjmKKUhfAvES4CsTg8K4GNnaaubeDbciqqGCyJzGDy+LoESYURjkiIjFj0GTBkzYY9AVduJvIIcewBoBg1MyfCaIoQLRGiNcJoixBnI8TFCOPy+RgYJNZEFIkRxaaIYqujHonGsT5GmkdfQTsLbf7mh7IFhVZ9MFqRobwKi6E1Cdg/AePUXT96HfKTFf9vzhLCn/28CvSsZTU8+s8qX4GNe6RcxK0K87IzpjSbAsEaCVuf3wCl7FF29mn8OL+D9lIspBF+B4VnrL31hfK1Zj1aNOymFc6SWfHNJnvEON49n5OKdQsFF/ascbEx5RFGUPfCaGtyGC1NDEPcehj5eYbRhIQ5YyyE3JR9RcM1LZ9Fgn6F79frOV84snEZn7WX2T6h4UfInRM+SxwGWWqTedYzmdxVte5fwGa6JkHnnOwdFlGqWbFw3z03XHfN1YvADJzGwXI0Mm6RoTNM6TvG5EjFkxsBXv9GpJd9vx4DtuycJVGq6gSyA6SuInTwQAm4wo8EhfHCt8KvO8bUfkK0vvsd/glW+DgY/WDE2/YFg89V9WGffPXBOxr/R+8Dppcrb7w2aCh6pfbUf1544lntuQcee6TfQO2hm+64rdctkFffXxAkeUUiS6ZSCENkTJixYecvIi8fiSwk7I2yFGh00ulfpA6MSxaVWHh7IwojeS1Gu/kH5H9LEjBgwmKMyxqfgAt3nrz5CSDC4gnsnDz8gqKSMgoqqpo6eia2pNsjR74SpcpVOqpGneMaNGnR5qyLwmISUjJIZSaby9dAMIJiWB4RwhEZUZEOoiNdpIf0GTJiwpQZC1Yh5jNDRQc6uuhhxJQVWw6cTTCJF1/+pgrEsbJxcNsUEJGgyCvTNRBdY3Npdsu21z5q/zroiGq16p3QqNkpZ1xwSVRcUlpWicHi8NRhFCdpGRcgQyREQTREIAZiIhYDbMY4uMxZdn19FTv6w/yqc+Rqosmm+IuXJCQmJatIVdPSN7UtQ6ZcBYrsd8Ahx1iM23wOX1aRLjPEYY7HnhM3HoR8RPCRhcWl5ZSu51/6M0oqWfIUKlamwmFVLLVqdx7CrrPGvSzppdzBooA/HgxwzcTwRYErnIs4tW4ZRNcv7meyJlQporRB2hXmECRtyKA1px7sHNBm87llq1FLsmlLqnFLilnLFltqgrNKUbVs0wqv3bFSrHJr2F3edXanuV3B7vCusdu9G+qmWExraeZLKI7RRFohKShbZ2tMVWwT5Wu3RUH/uxVV/3sVtftKGUwD2yH0pGF4QCeju7S7qfxeHJyGMdKrNFf5oFfQObSp9BLcV8sJi6UUPiy//ir5cOXMC6vEHi/nN6tXjyO1395zQcaTOzEChCe3oUs1+yefwoqDwKf+Lj5znukWjZls6WPK8bQm3FSpyKdToAyHDhgkDJBhwqOkTZXTg011sMBGZWJ4b0NHHFxriUWPU9n7tCP20npCnf+PiBRiI9O0C7vlM5qKQYmSNbYqpC/8ryIlsluVMqRNEiioew6UKl9ISslIIVOCAGS0lsprzaS6QC2X4imOhCGZDpjOkk1AKYeryBBPK0ACM5McZcxWA3feP9CsIhDu2w9o4jGob4KA5Gvq6SFMCUzzlBkKFMz4E+VxQbpWjeXpgHbOCPACYDCgEwz3DqiI+vuNjQUmU8/Dtd7NZ7aikHPRjsvg5eXI6B3C/4e7aSXacQP03oiSb0YZR+FqG+I3oOg2eDYPxpaBruVw437ovx+yH+bJxzAeg9ZjIX6MZx+n/XhQrsG/z/PMC1gvwQ8v8+fLcC8D/Tr0Xw+sHzH6QX0Pnn6fLz6g8gG8+AnffmWzv2L0Gz79hr++4aXviPwAz/8JPX9D2b8gSyAIAAwAUH3EvKSlm5cHPZp4Y/hoPlEgi4VyiYxUZquLtZ2Ug0Ioks7T/WyeHeGC3LQwKOYkTN6l+BRSmVARNaGOqjOaQbNqNi2qlc2Mpbb6bNSxOkk35Jb8vvq+CPe58XPTZ+SLVjM26h4NfDV8TfxQjan+HIYkACSQviDxaoWTTu+bVKfYuNcjA3bGxATW/XJk7dBaLvkX57s0R5lvN+OOtIDP2eLPivv/C0jz8T3gFYsB/TqbAnIkEAgaGEAnOgADYYd+q22KAjjyKrUpgEhRkeTBuseJJQMIBKiCK4PgwjJufWEJO3thhsW0pGgUA+nad88L4lwYkEuLQVeLgLRlsJJwSAeWRyUonwDVO1fsK1Pz6YMzlXefz7sKHC6pPNVATxoHfWkhpcz/unzREyhEWhLoXS6F3Sos+yzHqlz1Oq3nsnBWzhpZP5tkr+KCHsRFd94/2fLA3F6kcnrjXh8Vk5CSV1FT19G9X/MZf371xt2HvzY1t7i8+t+Wx0lOsr1yDTAUjsYSyXQ2XyxXqrV6s93VU1RSVl5ZDUOgMDg8dZd5nxtub4tZd3zU0lkFXy3F+hOHKqY2bOGSWrKqRzN069tcduW5i+u37v/q5MzCB+H+d7UQTTXDLYQk8h9YZXKF0kc3Wp3u3uLScooqaByJxvoA+Gua3ivjtvaRWgSQvNMEmUAAgOTqNyMA8a/j++PV8VPxlviJeN/gj8GxwZHByKANEE8AEnfnz4EfoetXJ224WxqvtgsgbR+kl4WHn/sC+35Xk0v2vl229+/S1rMmg1awN1COE3mgo4Y/ZRTVBREK6w+59aAucx0x/3Hph7Uj6+uVrKfDwCjBEZye+axd6oPn0kACh4Z//6fyERBothCeoM2Sn+l6/MKScirp4m6wx2bai6auTZnkk+ARGJlRUsmSp1CJMhUOq1K3IvjzpB1kMkGHygk6nELGSDUrtpx7DWSjK9+mv+jGjSTZptTqZVpdaSxOKaPNrip6yMfiDpBcpX1ScKi2D/F3DP3TaebMCDhxtE5dzQoPE8kpKaRTyVCuwgFHVTnmcrPJQsJi4iKinWfhrPPOuZu5STxNrlcOIa+AweLwBBJZOYuGOWa5ZMRAxjh9MxqGWL3nmuMRkC4yYdp3nXCkX5t2pxnjMGGNxwafPTsu3LjyJDSZNx9TTCdy8fDx8pNJgsJCouJiktJSMnKyCkqKKjSqnoG+iZld3iBLphx5cuUrVKBUmf1atDqpW0ZcQlJKVAwG0AwDwUaD1sr7/RC0x8vDl7hpA/hdCRlHYoLnYYq/QiYKIaVUcCWUHSHHSkAkZIuFJ6WFTw8gdIAFfNeP7/PyjYfwpUeHAwZWSAwdZlt4AbLPQoKkKFfKEqTSmlB6ZEBZUhuF7p9IUjb+jyo4pX32wMDrjePXxPxkrtiDULnQcaVgohdDpjz9IYw1qmtff8TqwwzrJ3VzMnrXUwXqorsvXS9FljeKlm/gTGYVyKuh2DJghOML4r0YKR693C2RJS/5CBBxchEXPXnH1SuNaBlyE1EDI4oYbAI6DMvcjTOsBshyFiwxMCQWm9zC/Rl+iA+IZi3zN/OSSIrFC/leYBsp9jsDqZgBMmIXefDXWpGBSwrMCsLxBNnMIowSZFiG8JCHM+WRlzE8BjnOVTM0olGG83BgeIowE4XskjbbfpSZAZnO09d0P/RL0KBzH8frzZBsWpIoQlhilwUpzqYVRJIxyJMy5SVuN7QownyRivLvg6kwZFgMSynjsoD4KyalbLatCIqQdCj6L0F7QRvGqUV/DWJsWQmbERkXA8eKfZnKCX9Mqa9f/mSLNXBDJsPphphIIc2pKRnhfIyh9eG0r5gGlv+LSspC5lewXl/F8YYi10sAloARRYB28eKOr1vEv4WoBO9rKP8Hzjg0kPBXUfE/1CGtEAWDoERFyjjNKmK/vOgQ/U8ldf/ujLtB2qNi+2UVOoI6k6DiycV5VWQJEuF1oRK5GYowgTLRqn62HvrrkyT9EHRFlPOzIF0ShgFQCY2pObzL7YtWVQ/xhHVoON49sMtm8iuahI8MsHWwC0r8jF45BJV9C6yt8MaeF34iehU1Bb6QakTI8ENm8csCaP7Yr34Ts2HtbekB8lBeqkVDRa4KooErBIsL3YZIt2q8o5hUvhsaaX+j7m0GFAX/96twQdXOo2JPcV3ZWne3ErGEMqGnNYI6YbPQdD8RVETw7chBq4+OgQEZpxr9nWS+NBME9Rt+sewE7r561Wt+DZk1CAPCl6JpNtHLg1Bk4xIsIFsqbjq2Plb4e/HmzgDv+Pd9zUvpqkL1cUEsTed6FcKLfBNB3dexMwawPodgZ5hyGo7TUTD3MQxX+VrWCRiQRVyLcWp9nEbD5ttc+LXcjJNw1/R1Dh2Kp3lqmubeT+5/GeahGtHMZ/uLLZgGst+NQUX63QRd5x2aeGDvojJhQ+/CgeSB2RkGFWvNRVaTU6Oyz4qIGnX44u7eSTovG5b4jLkkMtVCp5irnkIZI1ZnwVkuWL3Q8TYmqO/qI4AiIjU+jmq/DfdlHAKXfEN4PSQUTPZ3OBP5tDKGJ8RnXfEByhSGxfeH5JWI529v3h/unlidyDqDJmD9BFTTcGhkC6cAfwqLXRo4liUuCzgt0PeKrbNOQ234xCOrM3faCVBY48M6LQThTT8Qega0IdOWRdaalFbMSTDyMSGm7s7ButYukxSXIvSYcRT4XZTgieZ9UamUP/qxoryl+0zfwmL13pSzaSxWOHzkD3t5t6oIP4R2rHelpQn1JGwLfode54+BvBPmEkq6AT024LPS5uQeEuU1a6bpKfx3q6jGImOW7LOnViSwL6cjIqpppt8mYV8QMwGp0kP8ztyyg6SET7f3Kv4suMkoNsmzVMb0Oty0iiTOCZU611rPNjqjaKCS2NogqFd26FR0axNblSAPz18I1eBTGyxe7u9ENLc73ZXhoM0+nJa5uXGHZce2BpWa11HWU0Pcm0lYUpFOOWFcNjWkFl82aHqhIXzxWqFKWd6McEM0rvfDcto/ikysCaoOtjFDVa5dzhJXPJCOeV2+VanxbFFn/6tzIsbcOfk/5umEivWrT8de/L+sLgeN8bpni2fsh2jS7I36QUARqyTR6iyBk+CbGIsPfsjVD6HVwCpTGX+q+qaUb+kl/01TouA1m0GTcWjqAp2QldUm4ys9vFDTmjnDH9tWdSdVv9pQVEloUvW3sUn6lu5YvVfD8duKDl/TGdt6Q/1zyX42Myi26TWVKLm0SjKXPFgWJvR2qV69gehG1N9ATsTy9UTXEpyoNV7/d7rqCWAIVzZhxjPqSqU+7uE29m0kMRO91pOgPiGoz9KvvCDeVsmGfel2IKjvUcbB9D1rGb0kf/C1aqYz8d9xn5lZk1B6aTYydklzmerIyxSFdEe4ScGRNMpqr/FVhSHjT94jVyrbFV15v1vmdy5XuD6cVn/wVohqFZ/On2aFFeXp7smvfJTyslvDy6DZG/s9vZ9y2Ljcv9jXuXRYo/c2dYXVmv1ejuPdA70LLQRl40AgikaMVrzNSyoqcSXTn1hHV8ZJMzrQ7mFKgDbj6bCOqeK3SXyv0IT+xf+3EZL9ywRhDV9xX27lEU1IdPftsck4BLfN7kA4OHZqn5f2/W8wDdbPwaaaUa6nUe6Ks3zRtKsyFkonjhyQcHJq28t+USeuqB1QOV5R5lQjo+nxwOsdp/cmu61xTMLSHmUI3LZBWgWEJ0Q42FOJjnngF4lCJ4yjNt8RP7jrZiW0Vqi0mXZrs0+MYfuHfXscOthweyD+5sSj85MqUq4Q3FMmXzEcO8y7UdV2ZTfcrGzESUeIsZDnOcN8b/hnaGHmG7ruvGBuGyWn2rqkzBufVNVSJaa0I2oT8kinO6XjUOunkpah2WCMN16pyD54kDffWxy3X4hxruc5+WTQNZHWSSC01AkfUYQNY+3KsHKVBBkRy8Gg2ai4ecXMwA2lCxYZpDtxMMhmxm6gqBBuBpn0+I20kfWFP0f57p8huteInXf3aZ/dsWNVoWkzt+SDycNriTP8up1KXzAmex6sP9MU6X6v5PIVhH6tvD3VDG7T3W5fMBnFqSNpG4OUYD5w14xagZtfLvdrpQ3Yd4/7hb5NQVxvFAf1oVupl2fC/NvamhnvBhrNwj4DopaerAnsCPIGL5mlhHV1t19vYdcvSm11w6uxUbA79Bbqm0HzCBGlXU+BVx+LRlq92xm00NALkO4jE/hZVX2UAPDWt9Zp9Kdh4mjrtNZdlwUT1Pacx2PP2kML3fp94Jm+lKCblss9czFTGxnROguo8q9UhMeN5FskGd8zl2PKy7CmfHUb82nuc1OI3fcvwI/O4SqNUCM/wzDFkLUbHcaat+508Xd5bkyoI1e/O/9OslSMupQ6AvYifKqafjaB/qiSbBTQDLfEq8dTP610MH4yt3n1EE/M/EAjRadioi4A6Pudxi9JkFPl9c8u3jITkaAJKhGfNLhm+n8BtaFrqN97KdK/pGlPdC/30UL6ppboHH5vVYzk1rYnjOCeUCnFu5p64AvMd/8o+t66yxEcxNk1BJHWzUZH6uuCWDO0JFtr9LfJESQj1eDaO2PV/rDeBfNz/+9PFJk+dzZi/8es2/yw833REfz9kqt8zAe//mSwCGUkt4Q39ehmaBEOB0yHjlCOb9YPKe0jny+o+trtGNUNMYDPWT0uZHejjtB1D/mmf6IXgNAkkZgHkOYWQpPLxOxD2JbBkhdsjun+izIqJdrv3SpJKMzqUMOxoYeyDf3naVIwRSvPSBV1xhizoPwTVIaOUvaJdarmUZVf+F3oLVQmpqt+j+tjgyMVQ1Zj9fMhYV4mnCmfh5hsHyzqclE/0E/ek8PuktTzvVEh5LRYOmgIXUtthKVFewnJQtdQv+KZzhevYoREJbt07f46lSkfIWv78utjUdRhn8Udsi6SKsG2Rqx+H/eoMxQm1qRBl3WYVcUpUP32Qhn6Q1wPJY4827/+dFlQfxUUJEeuOzfRwmIZbzz3Oj++NIHF2nyjMLJELcVON6xNxnoUPQrktpxFdotckdmSs7gN8dV1RoIF28UXMyfcBW29+DaBf8Sb5AVqwO9u+aFIR9bCbT48Jk1IkOuuXU/+o3QSJQ067gRHcIXGMslp9uiwbfsDmLoLLCmDNl9ZXKn3pg6lIn/XU6q5vyvvRB5ZrvF5zz0lFOJG9jv3znUp4b5sFh7rMufe/gf8O3QN9QwaVSzQ0Lwr0ifnINZEAM5Ea/cbRLsxuNlClrzs2gA9q1uYE6mvm6Y/RUuZ6DRoUmT7xXYKdI1Sh05ekJLlF5lHshXKzfNva4/1t09pMFHfIVoPd3Zw48Lo0CHk5ljvCT1KXaG990W/If95vElo7l9RPbKfq0w+cu2Cbt92rzueu2XiIs9e7xlKNUmPS7+x6tihixZf3XK7GfGpc7XroLNHw7eexOErSTzusS3437D+wVtEopeOZaXKj0pL/GNSzyg1H/LJ0AOfzxz+weL2ZnkMqIyzaKEpiUmJ+akcI/x8vKGZgj1jes3kk54mM5n59tj6U0x7JQOtoSPUAvRU7f+eUa4Z9pnY5lJD3ozht7s/SK0Nh7dcmRekezdVf12xZRkfVbenDS46lm1XXPRtyOatEQhTJuuHP+WWBSgpJ1VNYr8qnIXcR5s3yUBrZ4Sj8yW60xjf9uJZhnPs/yoXdwTp2/LKrBbe3L0HOFAjVILi1Oq/VHhhL2qEujnx9iK+4mPKSPVZe+T0hME21vnvNCwz6qTbZkCyc8sGTR9YCf7o8pqcMKTS44bSuOuPO/mye5NuBDZPRiAMC0OntQFAnRtX/qTS/EJvSL6ZrM6Pex5MAZVzgoj/XzJ6hkWoJlG/AEsxzcZnqvfR8h5GWoduKMRudaXHf1M5wncsqstIvjrb2vr0x72CG2Tldiar4+6470C+VkuG6C9DH0bLXF7UeNPt/60Om676/Q4gtGVjTeyUuRlHXpqobaWz7+qPZHRv1nvnoM6o7ZTea/nj4npdImUwW5IGbUIfj8Wb7z9guemRZ/LOeMG/hpj1UFEw2m1Iv/0M73Fq7Z3BCjWnHnpDwV839z2OQTfwsbzElOSeCuLEF1PnKuL1dvLQy1WMC2xlupCdT1C5otUicFOA9mvbqDK8Tezw9gk7b2tL7H20ab+/q7Ma3zyosNYfK9s0SDO5k617e/0SM8uLFpBTKyrjNJPs2lXnJwy6eUdUMa23VD3yNmb9bn9noAChyqmM8xMJvzyxPa1u7/mQkGp+KuxBvlv4rj7Tofm97pYAe25YDT4KvYXKo1Rs2dL9qZzP/86lLSGnImFg1aBEMiFSVydmjJpoDEQedgojsWRGcd7veW5Rwkv3ux9mjJdkhCi3McagiYJrO2jN2kffst/ccsV7+0fCN4sICRNpGR5whQmuSyWgqAjujLv+FwVtZq99Uqphz02wLwvLrxcfaetw/OMVRZtFfudcdM7WkHm9tBmROEry2u7Y53ggNb6qGDrSsfXw167CX0U/qVX093vvnmZJ7wnHrUd/gFnUCDV3VXGmu+toaAtejC3hUdW7KuTYf51vPgsXNu1+e5lvDIV9Ejjpn9go2PLWEVnP71EXulbjfVK+L0Gmfe8X7ModLDtS6Q+R4GE37U2tMjDayi/RfNY/c0GXNaDWUinfugjUenjS22w4eTdXvmQhD7jPqIhv/eQZbXxmXSh6/0bP6/8GcMtWiyrsY4Olpol06vgiFqv83cq2Tz5zMJ23fcHpgCBAZfYgGAO/kg2vSupNAfbm89a0zNMW1pt+Oq/6X7KzMakmShUgBW5poPMvZeKZ9VtqQflDWDJ6rBt5ldobDPsk8DIcJsAYH1Bvh+lSUWf+zVfeXzytuPNvMmeL3xP+/yV6k0T3YCHB1BP3MPiUC0ZN9hv2bZPsEI2vLkaNUPo3o/hZ/RNA59c1fqiwNKW5dT0MsVTNkubm9a3uby+3ZxAWrRdos1CG21/+J6e3Pjf++1jVtsoHdvKXhMxBridhs9CyinmsgpnGncVOsKkwWvjzG2gutDUwC7pCdqYarzoJJXIFlXv5X0WPWGzCGHwWWRArcAaLP+jRDziv1/v5AersfN1qa8aFWNPdGg/3lsf/1idkBT5Kee0Oyo1X7Ax48acxrkEfhVMefP55UH4BphPpx29hT6ZQCszCzSVRmFQNEGrmoGLQm82abbasyZtdM8whNfEu+EKrscnvyOh1JdLRPGYpEBaJJOdZis2jDmL/EDMGAJ204hcavwSMNb0VdW32CEXX3rdSzvjqYvj9VtKci7w5a3YheP+6diaYLb1pe0zOj2FBPCDInsYMehSnNSa7XaoOk8/VPmmMn38JbJyEdPJRvYjS3BCtcM71tCERISnrj/W7XZkJdcx0SbTwibA0IsjmTQdw3id94eWvv4muQhnM14IHDfVWnQqaw7Szxe2o6dihK0OUODNs0C9t3jrLAtuydZYrtmVLkgdhLKd6exJb7wydgyfSWJ9s0iu+3XnmGMlVkWdXoG12LiAw6pW2Ag8NnATxychd1M27otOUp8NvXGnPlD43AvF9pm0SPq2C+1DLvFLTKWdLiKDLuh/OF8x1vv7WLA+4r18czn4k4qmmgGF3MVYEpBm/Idc3Tf/iWIyeUfi5Iz5FIBMAxt8j826zMnP+yZB/+0xL3l+Gljcueu7on0H3hF1+zh/zM3eiPKcMzF9Ft4Yefjgu8WPVQWp/oRnnv/pkdCyxOMvG95s3+Sh/2G1nbuUwz6++O+fuNFBuR5JS0xRzweViLjXNS4aqwm+hW4WL9AWLmV4WTkP9P4L47eEfoWuF0/Sy2UJfEC5Co7+ERyRDTfPMJZeLudA0JSkBm0Up8t8m7XDiCbFfLrmhyL7hU9cvp22yE1fMCtl20G2w2VurVjauzmLn/AWd8zqB1++NkwcVi727LYSs3RzmHjYz4GH61UQYX7BmPnA5Gvesz/tlzw1Gr7POcl6fwPxwaZslEDqyjfvCyDkoeHnFxh4+Ltn4htlJBog+cgZ8aF00/eWm5VTJixJgNuLt5yyOdva2uvQvAN2neSlzXH5uxOPNDfC5g7PT7C9Z633JHv5A5qzzJRDa9+6etF/Iou+76mju6QATznW/QdJm5pPfmC9o0Enr5DT6vwLuj/TlLJ7Mu6na/JtVwCbRBh/2bkgAWoH+BALawQnQa8USbkXAeAcBgQ3Fd63SHlQAACpKh3roNUhrBhz4UahO1gCrQmTXEK+P1hAIT5Ra0p8EwpNV2n+JEWBrMhshR/bZ2wRdQ4zNhK3JfPhprLS3cQajzBt/sQpW08hrU6zqM2NS7ZO5qFbrESGMzLUF2Ub6sQXwkzLBLDDKMuHJSngF7lGW9CEEF9qsYGkULpat6FraYTscS1swKYYealHZTMiqqq3G6LgwNDvuwH1kC64wEFhGchfVVGLvYzmg74F6D8ukH1lgBq5kHmTUDWw3JDskwhrZ7QgkktnYMW/bSZHS6OyaNGOhMOJbVUEosAspbfByMcs25s0quD3tmbrdSYNG9Gi0QfZCteyDrWJSY4/bU2JaI549Eyb7AuXyFMS0hvv2DJRH5qKL/KWdIjYK7E2wLdEErV67fdOCXQcJpGFfwCHDQiyXJK7P2ltFnzXcdhfC4CBuQm0A6kSjnjqUEyiVB9Zrd9Mry3xMaAml6aGDvF0e6m06atPy8QyNSUjcvya7SRhMYfsHmw2NiVbwxaSaJmp+ROtVZ1sdaORNN7AVF6bQ9035IpEdQ6mwz75KvLEWgsel90LVlWu+zDZ6P3hXYriMSke4rUwNExFoHPQlVCZqo2EoTz27RYD6FzON7tTwIBzIsvMA0IfmVf/5wKk+SgU6MlvqW93PTxbHDX3zFXnSGDIfyIMZB4/ocuAN1ExAfG9hybjhmZRPGlkSiI3mTEB02WclFej2EXtWGvr2rDRilkRkTIbDMCzPuFS7vm++PbGb77bhLwd3WJOHh42H30Pfxu3MfhvegVL4WwhEfgV7+OKcXLOVwb+AhqEYTypNfwEiwochELdekGNd3FZhWkY4ZuuHay25L3YorWzpvuyUYitl2bisAPDhNYZ9Ro7BsQhEUfL3ZbFrF9eY7Ix+tGKGy0g62eZlBVwWgbw2ROB6OmqrgKEjn3vG3rtHcmVf5UA5OqX6DcejAE4k9BvI5wgRE7mQHZ0WX/jvuNsTHBEV2jgHSp/dS4VhsQhEcVFUhgeE5/caDSDSZ0LMEAYFdBvDnUVPsBiWwFJYASv5KrzLDEL6hnpZf9n8AcWGtsjhCP59At/e4HYI+u/b7WJd998/DrHl5HKQgIUumUH4bxeWPylpy5a0UQ2+gA2mAMTvpoLAhzBwzC6oWf5egVGYy8HQC6v//kfBIYxy62WyB8d+mEqQePXfZ1dMiVpP2o+2AQxeWMvT8Xao9xeZUn5HNx+ludVZL05495ZK3Y1c3fIHT22VdtuI6+z/UFICM9n9dZyq9a2f+vXYqeeeWgCf57AtE//+bC3dovBjD+/Dj9Znpy5Ry7lVP7I/E04C6ArYLB8ug0Xwp/nKV6qa8drS8E69vfJ9nQ7wD760VzMYa5r/8CO9mvG6YEfoaowqB6vdN+GzQPv7hXVTwuRhlpOGBcbTEkCXAK0ClEIVkJqXtKqaBRlkp+jUdmj+TwZZK2s7DLAKRlrW+oiVTymepqbj0+Vl0bDiwlSY05ZSgQJSw7SsOyM0R+CpMSMtn2n37yIuqqovRCN6OEOKRki4AxO9g2DT6MaupoWlcBCW7Uduc4GOgT1xUndv9NlXyVXqhS3aVBjnNB3BZWzlIP5TVVLKdFz3PCj9rRCasGA5mSCJC/uto7GDsUMG1vECwfoWNIiHCmr9SGSvj7R5i+6l5uCCrR3imZKA3YpHzpYXz8hMnrQxtsWktr+iKm7W2XpRVpJRVZZi+tW2jX5jqCr6jTXLATH6r4ozs8y1m0RRljBtq+LkbFWwBX6r9RlzcfrWblvrSCwG78cImxMsRGXBG0tjk9TLm51k1I9w2jZndo60PEaTa2GLRr72bomuju5yIChKOBvOAmvNymFBpCAQOXCUPPK8RJVRlVFVQ7Nih+K1CEQdBGKWoJdbK4ZG0VV4mSRMZi4xdWvzgqlxoovhitbgDj5F1NcaO2RJYjMK7wxcEQgJCGdxaI2KrUY2qjjIozAMa5bL++hZz5FiQeTWXsdKVrmc4rkUzGjt4WggpB6iPWu0mFW6Y0KKQNxkdLKYFzuQ9iYzlo12BivZiAVW1f8OefmFCXqqvJ3GUdYSGSbURDKbAB5SIRz6pm09yBZ9Wj5g6wHbqes9dh1LoPAKjnoyGJB0g+Lh0wez2kF8AwuEsSFSdMlrODs0eCupt9EaHmINQx945FjMiyPowL6YR/p1/kPPAmV8aSFga+dF8Ernd6sDD/x1LMv9U/VosMc7+iz4pnbwPSzmVEUieOKEWTKK001P3/F/g/SHof+aUB2J/8/ZYDwRk04x17jPS/4HrYrMwjG8YkPck6026oB69VjD+mkqbmx7Cx3iWY71Wu9wlve7xu2+7gG/8fekkIxya44Vgswpe6tDFdbgerhZN3m71u63l+3/pi2X9FV9c0/rBb2y3x/Ow2eEj5iRMLYM1WF1PJ0754+TyjA+7U7Ps/GKuC7flrfL7XOH3dF35cPQy3vKnpqn7bn23P8ylZWW+oe+g/4ivUQX6T59jkFn8BkyhoWBMxKMEmOU8SbzZOZjLAprkr2BzWBDbB3bzd7J/o7d4ABnlvMu9zjut1yXO+Cl8b34HwpOFVwq+C0UC8eF6w0HGh0aL2o82NjQeKGxt2ndJqhJ03RxU0/zRs2/tdzQMtPyJCSExqCd0FmQWsQSzYmOiNXiI+Jm8SUxIWYle0hukByXnJWGSZ+XlqSytAkjeBvcDGthBA7AabgXnoLXZJiMLmuRpWTjsgdkF2Q3ZYzMlg3kNDlHLpU75UF5Xj4iX5bnKqIV/Yqy4ixFqaJGcUFxX6Eo+kqqkqNUKN3KiLJLOa5cUl6oPKIKVFeq92umtTpanlamtWr92qyuWve5ztIN9DQ9V6/Wo/qsfrt+UX+mvlzfrO/Ss4brjSyj2Gg0Ysak8Q9Ts3m3Jc2yz3LE0mK5YilaREvXSrdCVpvVb81Yh6w7rOdbD1lbrZ1WympYezaGTWhT2jy2lG3NbmPX2x93iBzrznrnWWefk3d6zjmXgQty6V2Eq+A6hHx3426uW+F2uTPupzzunnnPOZ5qT6dn/jm8XK/Yq/Ne7+P6yr5lX7ZP7Xvga/h++LSogZqiUtSA+tEkOoqegR5CG9BLaAVtYZFYOzaE3YANYA6+Po7gE/h1eB1+Ctfg4wRBmBIwYSFwIk6UiO3EPUQb0Un0SIycQbaTQ+QCeRqZTx4ga8n//PVw3DF/UNCFt65ZHOQiTxgwwBIENgCoLK+9t5D+nZI3hDHIYg1Jki5MmgRwUl6+VLsn71vrwwfO7+W+vLgInF1DfXaQfvop0MTliy3aLQoNAwOogIAKAJpJMBbXaLgOnL0Gkm2q13H0wcCM64cmUYO0rwpclXRtmaeIlDJZIkjmfCi6GqWJoyk8MguWm3MNMUkG5hMFgN550ibiDLPW8hbs9ZRUmrV50hMO+fZclFnVf8eefBLz3OtWFNUf7RVxO/if0dV7cVYrnHU6h+TDX/ADIkMwwpyYtnIQ0OHz5aBgI68cSJ6fX+GeA7o8gBEmJSO3RkcuzlhslsVtEIDH74gNFasmlB5D6Hs4CUKh+/82Dyvfr2t6dbiPqiEZr5xX6Qn7LV57EJAClBDWf4zETqwXsMxzwaRkdhc+aWjC5vt+xOYbIciAs3Co1kywu3zeFnQCFMRaX8Dust+P9iDOh5ebGskyqYfCmn0osFYaZK/mRhBioFGks2hHQDrO0/ia57wFyRhjr4M9sTWb/C/GEoqQ2m1LLTvRRFOEXa47fXvicdlpE5f1O4LpuKIRQszk6hoxGJOORFrpYvE5X7UkEixJLf6+1lB0DbWhp1hEQmKeiRUNt6Hs6ytpGqF2bMx6j2gNUEN1MNUu+Rh8ObiGqshWo1O6WLVLKI9iqhrA5n3ztugcGHYgu5yKtj3p2ZIejMG81+kGdP35GYvHvwoAtZjibR6V8NdbI+92AUIk5uzF2+WJlyMTZUQYhSjGsOKv8OAACuQ5rJw/sJJkd4ieiumRIkFyt2rYZouY2WIQ0/yCMhIfImzkxMK21/6GgCJmLJb9YeQiygStSMlASjQF5iJTxEPT0MAbJOHWzYfiKG185KFjoV7u6st/cJjXIwqDNoZ+13Absp7kaZUOdB6hkI7v+NfPwUhlRmwDEp6BlFvRKnKymoV4ucvIdpnXgEtoFUvRNblL3VdQmG1wCLlwF2Z7lqLnKU2ynYbHDglFddS6ztgvEOugtFPwiDBXvCg4qsvThd3xMsZevWyRLBV2HTx2GDB2GdS6WXU3dlGdwbf4mhszN5p+nPhlAYZkoFiAzlWv1oMoZzmJJWN/BFIGA6bggyNwdElQgw+O4FEdiqMFrcCBO7WmTomp2R7XiJjhEMGRek7Wynq6dpI1s9cZCa6xJgNgh1/Q6es52OEX1unrOYjwQ8i2U9S6XTCNMO28H8FzOA+WNgIhro5TujtoFMYG+uaypJqgE7MmYCTJ1NwWyDkLmjfsMPERYLEL91pDskxjuC8itaxt7jawgbaBCWZHSE6QvipL3VqDKYfR2jiDA9HCrqNPrWR5d8ifwfIwScMSo2JVZeZVWi432SNs48rDAfvLVdH6Eojy7JEJ1AqPQuGsvRnS/MEP3ljwznuYLdo39U1Izpl9qHhTNvUbu3lQYQpIY2DrhOa6nqnuL2nR1SsVtsKTN4DrBZyF6oOWUB/o560SNaX7bnTjxU6H3eF8GaO29kZhL3TfHtM9kJqlvIMGUSco760SOcegADi9/fzB/Yz62TH7obgKtuWDeVBRvGZ+yTSHPO9Fwua5/Y5t96XWqAwRkYPEuSj/8NCDUwYnPfR8jEHuNIbKCNm8mHPDm8ek7boskcIAn56PVOfgMqKCfbm1ASaufEgCsfdEiGCs/smVJYJzPc/lqWjQb1GnZCOMxPE7uY1G7L5OYjO8AapyDI7etU83QIJD5wlL7E9bEE52XbvKSKqYZpnxjCiOCtPgjvinc0u7wQg75rUE/4YFI0A4hRyHm9j8QPhM0eWICoTYq4GvsdqzSJZjKDEqRU2vepfQWViNWAoXJZQ4JKwgGwE6TpG8xpGs9WqDEOXqrX//UlASWxZd+wp3CZ2ZI1BOcAOmhuSmoVv6q1NeXHZy4LpmZUKgjM1iArPRkFx+pajms58ZwiSH6a5ZmRg0tVnMsA9MJWWk/HxuvRAAPkb7juqTaVi6dB2VbBhlkWnI4wT9S9BFdXAcHBl76ahTMgrCaxXp+Dfr0vZGfMmS4RAoS5lQ7ukfdNSN21ODGqKDamfOZkR20B8McQIIFepenxoVxKvqJnrNex9ysRhVRfLRH6duR+9MsizPwWh1hURzSLqrkUVUH1Aewb+GLR+lq3su33jQcaDfrlJ8ODuAFxu25HAKPvJ9J0H2JcgB+xzoKS1XIxN9GUi6JrahWaj6S+T+RLee+bTllz215sG8IgJ4rQJzFXm6VvfJ6wBb0ZuY0E5QCCHL9Jv7GAnKb1ZrlhikfQP8UOpuNYy4sodAzyQD+MyZD7ee+/dFfs1GYRTjOHA+rFXnGVOHUp9Wl52i04fYthW6BuFszOfOQX7E9R6gI17P9VIRE9vg8M4iyKOHAnBPgv0XeQy9BinlQrkwJZDFssh0tU2XdSJahpVL3A7ukfewbZ2t9G4ccxvm606IKHPrH3+s/6NscsqtmBpjJPLvmAhCMcQ6jTr1IFSk/61yjvay9Y+pnuPcrVrrMXz0LwGYk9P4N0EFnQv7ccDvD3CA8myqCPgYvMOu5VQR5K8WwM/RYrkp9XVBVh1lBhFcn8+K/qkpBRTLGOCJ/H7dfMT0PSY4axVEnHQNdrYmVmdn3JUz7GzvMyiFgyMBD7azxiI2Z5qrFVIerOG1PYf2CKfmTFvoDNg/c81on1dNK5dHkl1XKvGifd1TikPOdWeKIkS5EtbKFHWNCDMIdiPGw1jFbNPM8uKmp/Ru05qx57ibxjIMcy4AoqQGzy2CQ8S7pTFXQyZZ5DXm+Z2qnPcUbw4Jrlsk7coUjm2D5dQKlLlztqefs3cgx56WHDxK2UsuORxLlzFsB8NYcYdzCxTnGoOcdd1pLqyIbZEV2qbs8mxHmjBD0XZzGZcX4zrbNDcb7U0fDb50ss3surtxc1eX1glKSYGkuCxjPAC3RoCwJ75yC1jXyjLyv4NbFd8ifE7A+e5hvMCrDJlrCMV/sTJkALX7ulMfIE0qmzIBH4OSQBo3qA0EFiqxcS1vaKir66KsjQ1ofItlpyJEhVd0hSxJYw0L6XnjWv/v0i2vDr9oWaT3B/+FWocT0Ai03JHVCrIS8FZiCG4d5iqvEnDSsAbgk4RAKsnVHXEe9RzmEJWcSa/RoByw4rXZ1GFuMtpvHsJ1Taxr6d1oQAvn6uprITwLs0/XJQd8DEpQyoKz5pxZgLeKbLO06oqQwOUg3QFwAubLJcsCO3/eGWRqSgfjyQxI+8CQ0TOAfqe35snKBUeL2Q+1fNCOZw0iuC0+bzhZHQz5fsZtsffjql5Fm9q12RFpTZ1Be6ylO3WSGLq/E2A3pqDmRkDHV8LLJR1uTIuvjvOOwzNK4fpTzGm/vdQkYiMfoZKVwiNtZkfbJ3VoBLrura3OagZSbunr3HevUxBeWSRp47XL5nx6c+dip4WxRrUkz9RRzMCDQ8JZneMov2aXkURBPqgcTgBXU8vFCPPnt4chXLXpcMByTUwiibN2m92BEwg/EsePTQamboyHbde1ySl/DecYG76d//0FTCN1H3LCauSv+o1bd6xc/9//Nv7wy6+/ell43GIzMdMM4RdMUoXWU6+RRFG70CZXfKs54V7AojDMrSSw2v5Ev+YmOyVlvlu9sdyVdTldIk4gotgmu6ZhQGMHbgTuLdWr9CeMwNht6P2Ip/wbGys//NTw7K3dtdId+Awe+6W4LzKBgiIU9UsgyLBsqrNIrnuuqbh4H3bwQAeOpOaEs50+T3Q2/rTkw6ewE/ZjcEpoFtL6tC/TdxEPCqJmuaYk+ncYQ40VUFkz9ClpC6j6WWTt3+3U7JzN7fVBMdqxEcvk00ow0WShdD3E+XKo9yPCJjjW6zU3zZSc7Gfqvdt8inNgk8Oshx6H2oXn5DtVA4KHsMYaRd09OyA35XXlXFD5Ug3M1XQ8M8p3sNaVHQ6GI5zAdm3JkIrOTOkKKYpFyNWiumdED4MSiKB9uPpkqkhtHKIaF4aUOwPaAMWC4vEoayNKQYKsspSOLGOEpifIksmeRkwO+BgskfJO9frntmpNQUCPO+RCvPaaKyQb8KgL9WAHDjTjUWp2ONvc4Rk7DbsODjPqyEqEmD1jr8IYWBcDbFRCfE6whAw2med8z7qMUunp0ihKgk4sDSY5BxInExNTrlYuKnbtNjIEP7pKCJuOznmCMN2IWUnboZdns0fT/U63Q7iiPyRpPIpocvP32bOY6FKQN1wBGVAqWOBDyYAJTG6Bf/DO6xv+0jlvFSptr/BoxSlzn8Wy+FAnS5w/ZLbFohgnjq0RT1pm3elL6jTPEoepHEszTEMTGIqqVUDIM+TlPaqGquL1oHpxtyktw5GlrI0oMHUICos80rEqMM57Q2yRZ5B5VuchBFpnaY0UnDNGcVeVWTGyyQOIDcB9LuQ0t3s2t1HbnbdbLCUhR6x1EkmM+27L2xSgPZEZFXUILTTBWWsI955odHo4U+gaHB2bx8FuKHRzrNRMurUvG2+NJzAZpu5dOhDXKFWeHygE7ToJA9TvL8zTooX76bDFNdJf9jgd/nE4YKeAfktwssHPL/578/FLKYrZatir9vMwLuA5w2Wc4f9bVpYtdvSgZDjtH9/s0UsNOP9OpT8suTTpRWJXE721rn+jvsND8E4m5Ryx+/P+2wcWApqi0jfqyYyzkgVCLxxgROr/8IaOQjFqVlp9MQyo3NvaJBLVj6r+/vs/9CRjAkoNVRK7KdALQjObTqUzOA/8LTuJkxwO1B/RbIGliVbf27UazRgrZCavrVpUapBzpH0mozyJxeuzkvRa9dioAN0oF3L9e+P/hwYVrcUVwweYrnezCb0M5toy63eE6v48cW/V338kH272Azsc2O74+tbESXv402caoJhyPnyJJ851ZtElVrc7LSNL3rYbe8bn/k61e8mHjmUjPg9xlows+Y2p7Bmf85xF3Uv+bDUbsS/G8NCqeSZeAwrcdPFjxYxyutCYqTzboAfNuSc2p1Yf75KTOvC9tT73jtN9b7KHRY/b3vLzzx+Ypl+TME9pZZPJNpR5jPw1GUuXAjfX7TM88mjkdtJf58E+OzxUfgshf3J6IY6ZwowVXMlkvIIGPU17bmoBSIygHlQNJ0CbxTImeire7hU810uXjkbF68ogkiQ7HAxHOAG81OHyUatvvsU4WB0B3l6qKCMKhfzUVP59Kd5idIE2KIl/J420iBOg9IxM3tanZHrX80tFq1XpLyz+eMOG73xLb6ryVJ4JJP398dTcXCk6y3O8FScQTJtJblLKRRNOQ8kO6T3pkNV7+FzdSrb5ndu6/IQWNT6q300peTOYyYKhIXltgZIQBXmKndir5JW7SRlNIE1H/jUpKzL++TiPgKS/7BVYRmrWQuyudIHQU0Nv4DV3ti1I2ih1NexmD7ns3RVUnwwJ7if8j3bz/kUCFBylAVkdRdGwbqFdt4w9z+pd+RR330Ky7EE3RMg4foE921jPbcUkGas7PFgg2i1jf0QXKZMwur5x4RzxoYEHG58PumLyNvLQ1BVUUiWOg+Smep+n0vwqEgkm9easoBykOuthejeqB5EDPgalilhWpuzoQjTVOxdQOI4ygwguVntPu810b//11TdsxL4YnSB0N3i5uVlT0UTADrxNfBYroFZf+rjhs1hGji61IIeir6yLT/6oPonhTcle/gkglyampv5xzASO/WMppFPXBmXjEk5gg5C7r0N6MoI7hrUM8KvztuQc2PYPaHTE78WfiNsrGFmc5wQwiwiO0AAepWNNqs35X0ezOuR+TBS3qwG1ZPfq3gqtY4pm8zlRMb2hONYdE4ZaLr+/WixqdtquR+AGSgp+bPZEVDs7Xqw1GeSQ07Ek2LpUjZct5AtFnMAKUMzFDW8u8keVWKGfzK75kUighxi37zYXRdGP0b5rnMXMVfuSHkq7opsamLqXQT3TkNz6woewvwjEDUluKqOo9yKm7bfYid/SKOCqRQ0yLKrbn2fda27+3dQMx5RA/1t0lUuh8OalE1XHMs6TYpfAULWyKrGIrj3uSVixq+vcfrIGrn4hAk6gTl1pOGuv3yOHPE9LbpMUymnfn90y1Ol15UzY7xVxgzI8GqYYlHGAk9wevFajYTq/3LcnnlEiT920bNkrpzhXn96AE+Bh3NLbUB+n46k5RTWuqWWivGZ8CqPcYHQxNKbrMsBkzNH0zEjmBbuCDmM+2BfhBlR/ryhTm0NQ5A5FmPHV92ryWbIq6Iqr8pLGY/8kUy+/qYgdeq9gc4jV7XtNOf9K96Z9mUFTjFj1RAfzqnZCMukLKiD5YRqhyCLjyhiJ0ed4AjapsSrZHUqq5vjASVfRZTqaG4YZcGxuYN6fDocbDgqSOJEO/WY8+VxHmQFPViohnqDFDxCZVDJbJYt4Jn2/YCSoYSw3zHAZJpuBvbWhnTZgaHGTra40vwSzU8MqOy1IKD1rHeR0cwXVo8+ac9Rh4To6BLatDiW5FFNKK612ma/ggZwihNlqltHRlB0UT+3myYbJ36vAakPRZ7tDp0ha6K70TQO4CrZsBTJkXc6TGfUMueUBJhUDU0aG2Dmq6M+QDA8UW59W9O8NHi3siufQILruPQnmiNR6Xh8B7NhuhzB3lM/xoxrgW1yASzWhnTlCyOlKkdDw79QyTkC5L1pq/swxOgzh9kIqRWzH7kJHNplIpnACizqQUnNfwkKSDiFRghVA87eNjexdBHtpQ8O2G60KwGMF7uLnJt0uCBqMfLuNzM2zcJvtkE4XbRObteTYq8+aAQNCkB92XFDVvQ0JGRMSBpHxM6aeGZoGIJnQQ2zKug/pYfX5B9dgyZwBhfn4ORJJisiPTo/2FEUQYvFYVFeNJxL1FCWa5+iPYgxVlutqLM+Qq7uuVIB2rZgx+HYJ+T3dmXGfb44NmWScStuq0URYZtZ9gTLudRhvosBdDPLJqV1/+HtLYrbZ5Xu9kagdp2mjnbOu0r7mnapVlIeR3SxO0+F+Z4PtIWry9FGy1ebEoTVQu/vaS26EZa5Ni0uYvwVZubOW/i9en+Nb73TJ+qCeO7U/pjgWkyQuMM506+GRgjL8CqIyB+MebH0RepzEcUCuyUXCwWAuqDiOA87hkxRkEFXh32Xpo21dh2t07T5dUzUdJ7B2RKj87DPQujDltlkA8FMiRZmoNPe+5VqcRBHqO4Vi4arFUmnWZmaklgT1FPG+QRqVwgmgGghzkbmqLge4incNVxcH6YcOMOdA6+uPa9OdrWmS6x1AWmzNYLdFOkoUvWOCcSJCfWko8pSOdlxmx6PxBCfAlHpaUdGryux8/uM72vz9D885LajlTQNkNEfAJpMio+1wBgXOw/U7rQ+hv1s0EUNlvT56Te+Jo4koFHbeqaiNgIkTLiqSsVGeo7roKazjTp07n0Z9jGD/ZC83XIbFHfB9DXtgMmeLPt/OD+0Yz69mRguzPkgSj7eoLLU4NPrQvC1vXFgDnkZH9C0IdUlzPNAVuUi/M+ZUWBz3OJIExV9RhhDyYanPJGgBVYe4JTD/gFLHk0Z+5frTX45ozxmfHjJkWURIdM11Qu0VsIxe4mGvw8nah3+//7pWvF9/nN/QD2ZZwku9etQ1WC8BnyFZwDfhFHASPhKw/rLa75ghvYMPjpcLl1ak4jVMq/VzkTiyxvcVBjOb72K0sFytqGsrrHE9C8NvnhVwLV48f93j2+MzS68QAyDwHD7L6HNahlk8MdQMWUmlk0IYTLcoJSyCMerpEkNpulXf+Hfkj6G/YhBvBk3TDWeQ8xLSjDCSie2DIAnLjQLcBnSdoKuVJLGWChMt3sszXCZx4tr7mRopSjy/jvEJJI033GvcbWtPJaj9GV36tSGMPjQ331srDgyz9uSPxkqzO3t6LQAvJJRJ3qLublEbXOJ3GCUykvA05nEFSuFSmJ8vGPvm67/GA1wa41ZPGFCe3AJBMCxb3bU8+ba7uUT356puBpMlQfQfCiVw5+UaLfYn2fm+qPIcuydz1U5cXH+9TWdK7xbOuEUu15wuwqHRNRrhRtyU0ceMTTErDCWMCxBPUxI1NHSAZR6ioXBXh7U8YPiJWwI1+gAVgz1uynYiJNkPtpXj+i0OIyWawCyq87wNLVIc7j1pmE890qYJb9HwP+cXChMXhVo3sprtXtMTfO9B84KgmPCxx28HhNY4swgYMIaK3AUI6UqwEIHEvX02LKa90ATJg+VhoEXD0L9FrvI+JHusmupNSNJriZgheyIGYOhdh3pjDK8+M1l2DValRukcTcfUEcYhfBKhILNvzaFri5CpcCXTagXCYXuCfQIVDspg7SYbCobCuBAxrol4TBbkuZaQudD16t6/ODZkssF4lP78Sk1Cg0NZoCwS57bUGNnrcDbUMNTBWlWy5DKxfuoo7UN4HPX9oEpKkgVub6bpJQcMygNQ0b8oVjDAFC9m94XXOW1p9XwlRRSTj7L0YDbu98pWq0fnT7/NwJc2BRlFDqgenfUrRyYeIimYOn6ujgODUY9Ia5N+eC7n8gpor+gU8laU2jP6QAV6KIumX33FiRwVVV2RgO7FehrlLtqJBq7suyL0GOp7C/LIydepsa90VWURl1EbLW90Kd1YyyeSfjoIjlk6wq+Xuo+jAVd7Fx8sf6WqLS6sqqSAtdI60qiAtFiKwCk6KiwRhtvtwB+pohWEXEmaGKhkrWTVfR18v5FC+4snafb6yyio4SClu5Op5RoUIh3QcAkZFlSrCLlrVHidl1gMUieBApgwZZcjpA/l7rYcDuetXaJHCp2Jus+UF8bh4ozeuXc5VnQiqVMhMtwxoqbKIouMOtN0qAsMLPKAb0MdkdMKarORC+mgXV3XaPhYz0XdvLV+fNYkq9nupSKCIx5AKRS6HnR43Nc0vVZqWoFfGyG1DLiEu0K49F1acXxZGajq0ycTUmeCFiSEdwzTtmwvrMHo87QtW2nXn/mCF+NVdaUx4GrYFfd2tqgzg3TQlFCOTv0uflFjwzsUWzGnpvLrRCeNSmf14IK/PYSxNhTgjEfP8B/C1TMKQVxOF4IjOB6n8OoAG/0eR5jkAQVj4cJ85ozp1kTNGwNd4u8POos6+N/uLX8S+40ohrlnBO7/lapSZHg2TkoUVu2J0CNPpw9dd4lO1rW71ZguKf4kfJ5EeCiGzbluiotsQwP/qYiQCbeyDCnIM7oO4t31h2v95Ip0d+LNO0ri0i1FeVwdH82MAYWLcNPh+T9TWZZI1qbTCR+W5m1DkGtGLT6eXlz7Iy1NK4LdqaP2HpbmrSKgqENWvbDQMGrt/TekFcO36oazHfZ7MQUKjwFkTBjXnIOQTpTHOW0aOORJtDIVu5M+KpTmFA2ajHEyMM4Oc+oYDe3lZL0WhYHruRkjuMi8wYIYG0rITuwPK1l+VWJIikZo2IFLfE+TxyX4o988F1CMXiCXP21BQjhj7VWQTS6L8ns+l/J41uvwdJT0xAaVZ81dctgdizg5hz0lIJ1/3bs/yH5kurVnRR6lvw8p7BYPDN3H1+fJ/op+YXN8wzJ93qE8CUe3HQVv3qoIdUk7TTcLrkV54437+/pQoxaYs7X3iVxkZbo1pxaX9Skh8a7AUCp0Pree9iyvKD2BI2Hy6JAabla8/epB2oaomqfUCMP0joxZYC/1riwYVO92eetZZg/PXpYfgXwn/ouhVMDH4D5c9xT+B1E4IXFkuhXmNv/9LulPEYen5fOM/J/MmhXCB6/BCGHoqiNbExDl9X7fcsl2TMDG9PnWSDc+sahpwIkByrTWihXX51PumfoFawHgNZW870wdmc8fowwJzAcn2XQY+x7l40odBkCwFaChbsN7vgdjXIK/hizL7/XMmBqt+pUFOG41m9EEHrFZJLfdMdspNQ3xXFfUOsvVwghgmGBlS4gH/cungVkbFQoBY5RoXOaQC3JyfFg8DmbJtvW8Mab7lPmp1eWEUBRSiekrtFCrRpkFRdE3TiZlyk+vc6AzfS9MWS2TGRBQ3NyR1bNtCJkRzQHDEnbZSDgSxWvADFnNetkygwDD9ourjY73//OqGWGzuKN0BNuCGdDOAK9qebXanQeswdQFDLf6dJ9yKkKAEGgLRxvLY0tP7IbcU6a18V+7dT5V2UGXOu6FLDD84qRSAEMYjmFS8uufh44XD54gP/6s0h7DE/L488u17n+OmZGT67/++l7C0B1C1+kxEYYSieStxZg3OyFxqjORuMsCcp1URBJXOn2NuCZ0hqwVuaj2AVLX+icklfQcVn0T5nSy6+5XtotlUANczAdo8EADW/XYzo/S6edgoI5qMk7EWvv+AWft4xHQ4TlU+QgBHZ4zVT7mAhfGYNDHv4/5sgHpQyAl4qMSZgfoAusEIA0vLWlwKdLvCeHxHgsxJRghBytnS8PRo26DuXW81I+I36/M4IJsmTYxXPd5VK4AfaXjzi5OpuZvhEhxgEEQaqRrJygsRjZqCkDX1JSfBttdxHCRlybg43x+Lx6LBRhCXeFK9DwlMBcLnjJ0VeKjnNXYOgGxYc4+QhvcZkDXUFXOriyJ8yuBJq9h+/GT8UgjJpNRqcSERMP2pQ6nyBoXAUgyGeAL/2eTJvCHiWlO+k3qQkBSXCHxJXZGYfAfLbXldODny1oBrKpTQdsyUQacGZhn+XOTnhWtUsxoFR1CFYXZXTWWqTgH1SBgj+lHOUwqrwykVDtk/mQNHDyTi2WwojUOXfeKQ3jEadJlGCulSINsiBXrUx793fC/CO8F8+tUEBk9TMpsv5ke2/wDoNmbbqfgHFKDKXeMjnDilWBhP9VHT78Hr3fDek6SYhZdb8ypbf1ORA9e66DH/4wdVa6yksuK7TGkxftnl1exg10RsMi3ixfqoos36twFt0KjJfifv/RY/Lu6U+fP9cgzk05/evBgZYum9QmOufpeqdTgp320dLx4thDT0SXlTe6RZPgEnc4EpWtoU+R4CZJE6yTCUKyCkqsVmky7NjKioOJzi1CxA47Z1PPl/D7gESR5iHlafJi0TPDoXCWH0Gsymelj0F8TOYblAJksuzQ6q4kELZbg04GplZVqQamE9WEZE6TmmpuA94Yj+tgtY3WgKgOTB2pi2kycQ7PLNlEBDYy99k7IynIIxllaar1szm0YqwOmlueASAIOzi9DVH2rXq8eaqSBCnvlY+E/rlsvk9Xj/1jH/bH5ygsrLj4a+7a29VznM/JIpz6pqDi4k3BEW92mTE9TfUXJwU4GdkprKcZdWM3O+uzYNFkI6+yuEjJ282X6PqCLCCs5N08zZ78DX+hSoO6gJowpQvy5SdNRvqBmDaMOpZ2rRGmvOKlIxGUT+8f6PePknJLnBCGXwyYLPHGgye8C1IMHS0pKtCt2JPWgWmoJTkCJRHNWHmDa3ogIZ3BHOqsO+jtY6wPJY79Gb6RODvgokuSks7c6lK5CuXhH0MCd6aqL6DsQwZXg2MBuk+0or9eMEKfu4OjVmSWBuUPwti7BM4riFF5ezIErluB6rOb4ifx9FccaTsqzpbl59549mS1P3s3iZ67TZy9cgrf3/9/60xMnTK90tF2W6w5Pr3jL0joMWgBcFohFNKJQDFd2bVFiij43oOBAWtgjrBVeDKOrvkchueQ4ZR0F7YF63pux0UnjM0gkoeute3KH6GA9/n/YlMxMhcJGSXmADzKjplAopSrwzoFiXsfEW0qCbgAIS0ltLIVdHWtlPkxXKyq2BEmP3NnkDfgoGtsUk4ksys34rEVGBjnbEV7EKIIr8TkOfay9rUdSYYA4NUF6GnX2oyVHFfJulFeBEXqMnWshVudq9qCeTraA9ABecTztcbxdBEK7iHpm06hjqKOXpmDehyPNOUo2iuBKauyg76IPPI7YB9w5xSmZe55ed17ie0cPI70mjRNUcxXUeQm7Q1zjUjiUB8K2tvMfdAYyEQ4ns0QmGva7ZWODXkaNa/ZjxNtail6F9OYV0x8J7R5NDie4RR6cBFFSFImhCUMUGBN8I9/gCUdGSFeuLbUfUYflfCuV7jloAjWjLrCPiDugz+EoEF6r4JdG1oMEDRNcnmg/c2aiLCfqMjPYOl851m6DgLamWAngReZoTMtBIrOHkzstQXyiApp+e+mdgpXwrpaK6OofdNWuFsDsk66lFOqt17CnQctkFGFr5+kyEum2BidXjbbcIa9e3AbNeWDfk/2mX2eAj9fWNZ5sa6mv9bs7n9I7+xq/VniGJJ45qeQOvqAiZisa9YlYaU9NWnJzclmko0DFXpRU0UmKFTSmqx6lnsuUA+KDYcrRne8AV4+BzhlInmjyjE1U44sB/draQ4LDEiYs6goyZhYn4FDvuolWnrOR0YDHWyUwhfGdliUzUcHYJ6+O64E5WBTR6+MPpU8OLdPhkcwbeGwL/9CuI+dGdCYyMRVe+4lMLh2Z8ncVxPvVunbzziptqnO79iQkhcxYRjknzQXOcJImTnGRP3hAhx+MIKSrkjA0hEekIsax3zxGC3TSNV5l7P8KXLo0frqsfGymjZ9ul3oa70o43WMu1dJfCIftrwWMMXY4r6EUydMAv/mVTWMBH31yj/hsPdClj797dX4koyK8TuOYgcJt6+QZNYrgTvscC70UrK1HstcA2doJMhpzw2vv8fQp7j1UEwtfG7E6bX8K0MUaXES6Ab/aetbC27nkiO3tava28y+4Xn0qHIOdbbCrjlGDCO40O0Yb6mEQO/Ep7nIwOj+82kTfhDcI4y6DpwPftcvB2DaJcHM+DGIn8xR3SQ/Ujeg4HU93GEM66p6ApAs8uO0yECjw7ZCVGXYZDAbc43WV01ApsAxGwyEQG3ARdxU1huOzXE9XTnfW05XTXI/v2fgUs7py0P6UzerSwaanbBYeZCAo6eLBxoQpR4U3sn1+JM7Lsd42jXyTanug8e7OSY0sBEsm2EDvnS4vZ+Cc+Klbii7JIjqJHkA2srLJCXipSFwamOYkHy7wSz4z+p8JSj560QpKAx3NsgJFgd+umaCR2h9uMPfZL2EiFMTAI4IqMabqP/hAdSRqZ1cCzzpCW6gTQJuD2kO8FyFQFUu3/bs76mAlUSKtq7zJZsQjvETOJL0SlMiOzUO/Mx4ZOWMPICFmkxzwMbibaxJbdlD3K4c5iJ+LQ2lq9VZW/XkABdEXy4hI7AHkRI5sygp4LTjOayzeIjeUYuGpwu9/3PrllxPfDpNz8CsJbyHmTTtUqsGxGgrpHtu6/MQqZ4vMBOoVDIdxaELpC13ibyRIepA7m7yI14LlV3YTIUd5EDlIv6bivknognqCqfMh8iUF8zuM7Oycat0ELyZeV7swpGcJIr+VOgqzs/r01YQ3O4ZzNcDGVHZJw6xpr+zCP8HG+HyMgle1ieCaz0YsOPsrajnoMRWj1YK356wa0NTCHvO5Go5AC3O7j9XQjr1Y0+kiW7t9mK3pfJGtvamXrbEvwl1wihcMqcDPxqVyl3iAqHMaZITWX4Yui3+nBYto8lOOS4/ae+aei07u1MqNGzflYd8Fi+3o7Pw08xk3AfEkrv1NeWklcfpHBQsIK33mjH3LWQHSfz4w8bcwykUG4tZASL5N3DzqqG6lvlcnoPuHIUa4tMynpevNWQcr0ER8AwliFncoB8/rUXxjcLi4F+5lxSsXphveoNswTFOnHr3ZP5fmYEV+DasIHlzjUWC+aI6YS6Syr7DNmEG15c5h004cX7GpYcNP39cdoiQ+XyDOz5fNe4n/wJ6/gG+FP/f/H79urv/xu40HJTx6Q/xYv/nXf2/DX/2xFEYD+muawxdQFdXKqsrRdOWXlJLHVrUd4zAHfuLLaeU09RSSyS7klKKmhEL2xkyWsxeoduhW+G6OlguUuKiWCQfZxDcQJUZKi5Qa8UhApAneKGm0NzExDso2xWfkbSd4si23I9dsR9rKBbl0m/zpyB/RZY8rNKy/1Q49Ytdo4l3NFwsj7SLUReajYbLU0wAUa2jIf5L10acJsHRiWbYMD8cx054deVENdXJDqXFAeuR00m1hOzw7zzGAUdpKA+cvxgw8iXJPSzQaoBGIydOS9noqmodwSQnzgFHAMCI4co2Ou4HQcW0/kIfRuN6y7Cunjg9WJLPl8oLWxry+ROrk7FZAO3jD7kBR0G4tmuC7YrVi6mhiy7rhCjplXLUaMcNwLm3ByLcMmUuYPK89Ne/GAfajQpo8nA6R5jHsLorzkQa9IyG1rF28/F/38oTX9VRlkd6Nk6hhie6EiCuubNy4n9zGcY3NPR7XqWVi/+S+BOfS/2m7uTFEshmPKyCx2SYHSAGzeAWm9GvgpEWD/KgDLShqN7Dokho0eyA65QRWD6ftOhUczeNZ/N5zZWVlnscjeKScxlPbaXJBFsUFXFzzAczqiUdbwbpbd5stdnO+rLgv7MnDeYaLTLQGe2P9/kN1of1EvZxvtlvMQ4MgAMNefBCvKYbdD82DCNJn7/1fg+3GmmJ2n6672I/Hu9jWCNh+Ixby3SaVJxo7dEzqQSeg76I3/HVrww4ACZhisUUM4QsLe8LmDYZyNp8+rxgZPk3TTfqGqU3thXJ+ictDuA3W61wjiHLWlga+FJpxwi2/cOj7mB2lYK0hLnGQke2+5fYAY5+BtsGqCp7558z4x7W1HzV0tmecJRyEBBBxRlu3N4sqfSB+hsklIdp7I3bsT428EIqDRsD5AgKF0mZl5HQ9218A0kNkECHvaRRBl4GsPDXyxLzXLokjwjvYtYR4X020+NHCLDo/0l0bKQwTe4lLPeSRXotvbLH2b247ILMI/rC2rrb25xqEfBTlm7KynkHymjb3YEhWakmvNZ1WU+QSXCT4f+TWDPMaHcFLjVPnaJ+9etMNYS09U3OiTFhgNTv/GQNC0SqOllVfG1ybuxYtdI8H30VjdzCal63+Wwsw2Gfe6X3ksO3ARntyzGtWSKfBfuKuYCxuWjf9m7qGmprTbL9nBQdilPqLJhgNLCmjKeIp06yLdAKzAweculw0ysIs/reZTRNzm2vpFBSJCXiIos8viRrK0uQ3hbXi1eoIqStA4eZlj8SDz9Wkd+M80o7ZMz5zearp2bZd9KNnQuwDw/BYvjxmUbyK2bN117LF6aZNe+lmkzlmqJGNhvEg8W/Y6SIogWflIav/eqamzUY5jYBihpGgtoIX+wuykJADibb8BhQZysCU0wbqxTwElSVZ8Mdk7hP4Fb8oWG3vJicJP/cN1NRcSIWjqcIyN2PI7PbJOvjjaVl4y3ZX2b9Gf8tVJm2dbzZbc+MhZS+ZpCGtxXnTqo5E2I+SKZ1O/2IEyCEVPiJdZF6xFf6Fk+7nYxccBjl91artE1Njw32d7T1ABD0yu7EjtuDD++KpockQSYZShe3zDC+a+Q18c3E5ucG07I9vkroIyNlzpDx5pA8XVB/h9p0jFzsu9r0bW1KMhZw9nP2PCynWOGMkHdodoc2QVtSbuc2ltU6kNTJjyjEAxcVunsVNYvum0tZJdPMwZIxgP0c2weRny1vaptlwQoXV/HIn6iZoTklcYWu0Vlm37I0sZU+KjvSZn4+fTps2nQILL94dyzOCXNdyW//P3TXJhpNL7mcMhk+mMVdpwC/Ti+6STeY+GzH2MEaD6xjgXXN12mKXMFKbNMyI3qeujB+ulAs4eTT6CZPf4Hyoe12Lwp87AKGqc95xKZYulIvFAY305MliuT60Qo5KbgjFswbk3O3eEm/QDMe4Fnz9dcPRCvHP16ytP8I8qYlMhOVhtRFVywLfdaJ0IfQkjqCXLsPB5LlWC/F3fjJ0nEvIC0BAA0o+gMbvOPyT7rKeWTS4H8E2BinUxDcQgSQgvTZQza9mNTDDkLz2NZLOhGrQ+ENhjpzE4w7vhwQwVToSP0diHLr9tYaLwBb6CuQhFSMT3yQ5K46yCrRND5nATghMIn2IrGnohz8jxoIOYBnKXw1FsQokPEczojR8d9hhw94EkR8OsI2cgyIbN9i+m0FHORcZaip/x06uAnIHRKuh+YzNG38UXANEc5QIkAGcQRN+cEm/nAS3+EMdPIaBjdQkMcszC6hdm7ayy5Nw3mH4MlMrW9f5oQZHOYhOgXTQGIxPA6Q2PpA6xS6RYNjpaEUaPYm6iHR5/pvkpYlvB3dx3HxvYtHV4VmJMBqjtbK/p8vdsZgkLnxYMhgPCEVJbdMTeDA8x6puww6eo62gpBeNUQF1Se2My4qXJyuTyuLUju4QEEoZQ0d5ox2PH1iUXfJjBumq41o0cDpQz5+SZ73p5uTiSB6kEMmk5Dl6Il9PXQgzD1gsRu8RmYmmS+ogkKeRmS8/eu/t2X47yrcrbqdgGCJm+CC9tFCBPxfjDBhjJZYBfmIemrTYqxcUKYnnRpijxnrjeT1C//lzzj+hck5TUllwDnIIwP25blqOFrVMXbuu3OgMfrF1GuUCojyLISM3LjtILJwxk6/QUhhYoCycVT+OLCcTR7BYC+Zv0lIjS4VCiWRmTAznwCqZ5Tk/5R3wF1vmaBblZNu7TVcrpXRF1dFPMkYFxZltWRLCmKWwIlCImhE0lfQ23myC4ui13OXbcxBd4rxWPop84D8SsBrKVFUpE5LhpE2HdbCxWTabAdGljV9yQlQkFraeqkedKbR0kN3JhSCyBPyOzafj5fX+tLb3FCsFZT/ws4ocmgOPp3FBiN8qTlzwMeve4HtJJqM6G1fJksTwNxfTmf7RMZZGsTXvlrBTk41v5fVO/5KKyW3JoKQKqqQ/+blWo+hCIbriCKlYg5+iQ4E5RbJsD4okLwb7jlkwVXb09xHv0ZlcpcXxyHNb6HVu2muv7iwxTCkysTs8seHrnoks0A6cz6HLwtAnb4Th/uS+WqFQsw3JsGcjE6QdQvfpN5muBCNIMy8ZLK924CqWbynNGh9oOd9On4PYhBlwJJ/f4HeOjpNRaI0StmGJ9SSuXOT4pEg6tigH0aFcyOMiIZYZdou7w8iaMc5daTtl6fTgoiy9c/Z7syVp0+WwORQR+AP8Y538FtFpBe4S3KZaEnorxqUNdveE2DMkRA5RURHW3WZDJFukAW1GQOOqqcHtVlQ4p4Ql5Y8UoMah5s8uQMCVHKQiMeqFiI6Oh4+8dX5/5fJqRJiWRAOpemLPoYNck5GWq1F04zKA2RTlf8IJiDx4waLzxt9EkD8+R6xs+1TcNEd4e74G1ugDPsPB95IYSFM95NMijUcnGzbuT6bxfIFwnIkNYR+67N/HlaSpKamOPBqBIqZVzJZ+FR48lFZ+L9f3dnmIcjtrEj3icYlhWCKCpAcP7vQ9Wb3tXPd6SG2EkEdwucg8OPBF5JUYi670BaEDeXl1wIBfXDeVrEEgO4JO6HRf5hE2FGsETnAMJypqpahpJ3BOdgfqmTzcxTPX1UkU+PFHvzzwjjFBejyAGk4XgyAoB3nvyq6AvW+GoSk6kyx4g9BAaeJ5f8rXQ3mqCpqt1lLW3Lyrz0QDybbVrUJqHYGoqRWJeIDAfXu2pqmDcUJDmcDr4WliFVRtTAaO6k1Omn8i4Uhl+nzbpgfPmWcgTE8gDHzGLT9kYokOnjTB8b94l32Ov3XTQ0q1ac4kseH1U1s+fakBr/V9fqLGGswFeEE+2isHDAWwLuHnXyAYESVScUhnqzmTq6uckucqLyG1NXa8Z4/YrGfdJ76LEOuEa5IaFS6V4SULCrNyqyfLPL68mpGqbLLaOTQbdtI6hBBFt19vlHgxdVHRtUrNbfGax2z4lIPI4naxgHzhfv7dzYkNGeRxkGPcIsEvZIYH1Xxy2/bTkWHCBEEQ+Xi/HAn9KxvKAn3Ab28G7SuaeCHFtih4lNStmTDpqWTHaIyHZlRFLuOEDmUimrd3A5hHRqEsBBzEiM3dvDt8zVv6R7DtHSmKAqZcRvkcMIGL8pRIY6CRCQafY9AScVAB04k7wWctg7wKV777MUQ2e052PP/zMEejPQq+Zdl+zkIqnOKdpsjhDl7UwXSL04mLgmAopbxQFC3OsHXlhml7p677uHtcYY/g90NElVvWr9+eThZF3/fFYjI99U+6yEajsPZUUebXz3sm22syV9sle1SAAIAUXGgW/2XjRQf8xsuEnAMAONnj36e/vPkjyqYa+8fvKCpIDwAIgAEAAAJ4i59R4YEGMB4Q5d8Lehnes65dC5MOWhbPB4FUiJODUJDvzUc60oEl4BFcIAgzLlap0bcpFGdIjTB28Ngq3h7lrfJDGCt3oC5w65ccN/ajilwS8kgbQZCcwCOsXYzgi/Qpfof78Dofs/OwFEwKOURsgCVhZwcngcAeR3kGH1fmkSQQJnlE7Xmu5ro8fB0E4Xm6i8yhFWdIEMA3uYcMKe6Cr3jsQ9428prlQA58GN4SeVNIkkdk+nAjXNQuNFwBb/N4tkxhxRKQwuOOWJi16Gjl0kkBH7RzwqOyr79GwouQJckTm3CHUHDb5Lb82mM1flYyUlcvbi9Php+CHZIbkgRJoWZrSpPLyvH0ep70OE+5nM8e6M7dcJB7gEkQJSTshK5G10LW4lJcJxUBOMingxL84NzKG4CEUU3pSe6PP2C19F5QPCXp6kuqj7AK+LR8GP+xFZfy4r/gNk2GTaZ3Oodhve7BXvYthGoQNrMHwX+2Vw5sTdRK7Eg8CNEzOArHtBkQr1rg8gTIHxGAExkK3vbTy9NDmMZz9uQXXKPz4KCvQRgv+RVmEZqxkX3cpv+KTPVnA1s0YXZtJ4z5fkMBhbfq0YiCDHrcTj6y/GbFe9ir6AN2SaiJj/6rMa4PldCUg+H1VlQCgPd179aOgEB/b8eAia5tx8Fdxe0k4EpuJ4MPfe0U4NL6nkzwRB5CLYdT0I6AgDUKJhwDhXicxEQ9o4gd48TtArDwaOdAA6d2EQzgtEtAAPPLOheYLyPg5RUoCE0bS6PIUln1tDUpWDWaXFGk7lW6MkU35hTiKGJIFpUOybXFe1UyVqrLqpA8QxZhbKt7ZDnZkj2glGulvbbc0VK0otQcpdja1Esg4ihnpWmDt/nlzyqxTTYFR7VZcfo1VUvW3bFq3YrHigraapGFsHDMijsevvCaDQm7Tpbo+tfvKheZ4LE/TYo1CpeTdf21u+3BJWtW0uBDS+Qd5qkIqq8oFU/NKtMM0i211t6qJdc6F269Ekwti0kiE5Rsl6I7iq1O5q1/qMo4zMsO2esMwP6VC1tBX51aD3CJSk+9/n7rGi16jDhixsmauON5Tf7SdKhwOm3n/gBEmFDGZwkOaWPfBRhHqdTjLduuH8Y3Jjtq3fa3Q3vr637e7x9d2pjjrYK9gZucLvFxhhv7Nv3S3D3y1mfTkejbn/35TyRTaSWTzeULxVK5omr6ezyzl1b7DdrK7/WMaeY9ahTDCZKiGZbjBVGSFRsG/8iqG6ZlO67nB2EUJ2mWF2VVN23XD+M0L+u2H+flers/nlPhSDQWTyRT6UwWzxH5QrFUJivVGkUjhuV4QZRkRdV0w7Rsx/X8eooJZVxIpU1m3Vx0IxAlWVE13TAt23E9AqFILJHK5AoAhGAExXCCpGiG5XilSq3R6vQGo8lssdrsDqfL7fH6/BgsDs9KYGPn4OQicvPwBuu1yU8iCwgKCYuIiolLSEpJU2TCw9YvJ6+gqKSsQqXRVdXUNTS1tBEdXT19A0MjYxNTMzJyCsoS+DXznfyO3xBtdaLAaCsoJqyRgiVooVgcHsSIGQ86kS9rHcqhmK3GhCCu2MkgGDrFyaqeN4SdNoKhU2GFr0wwRaUwqiunaABR0JQYGi8pRQCogYJIsJCGsqa+85IYyoalmKRExhHWKRDIyqaSTTLqoFaGMhWgKAN3laAkY5WXikPSxpJCa5FiJkjZIS51NQtQCdhg4rlCC1Z6QG0qKTwJhgAphhUiwbBRJ0LdgjDcY4kw3OOQ5EGGJ5wmk8l+0yWCTQ0A60kfqureMp50XLH7gz+0kK74+jEAeEc4VJVhXjVjGPVevT2TWV4sCVZqnsb1PS/KRK2KCklY9VBXNk6KKUoF4k0x4kyxAABKWKd0qKoDNkHJsUAkmJKEJwopdyqlIImKVDKHqK6pcTZxpYJEJa+SIofDXGLopXW2hyLbMKGj4eSMU6AkJlFBkh9IBMEkTAoO3RdOkoH4uteyCZokYhNpoCBYA0AiCf9nONGURaeeD4a/6s/P1Xor1hmSgsiUS+W2Oxh3/uXpL19d/V+PxlXcxq3v8T0jXBbuMywfrw+2tn61c7L0vyYL7lyuVu3r0vy3P+vZZ7t1+//at4/anBSUQmNxn+Fvm9wAgUj6ZbprxvaJrIpQo70mFDQ6wCt4MJ1Zvj/0dBn7pkxxrw7ZMC2e4fRo3C6XPPM64t7nLuMGvTbvvHr25G/iYavUpObZistq01yNERlD31WyxiBlKV111zXiufcJedOQ87T/qfSd+ZNF9Gy880pknp4iDtKzrkJ5RXjVQWDFXBgMYti4jdayNlrtwfv93fULffoDmkPAgvtzF/1M1B2+uNFwMThnFPUwmJQUmbIid8zrjZvX+3n1BPEC93H22rV5E5/1VpaUvT3nAbGc4nPdEefF3tOisetcilphcAIGHJ4Avh3fe+ZRt5x1Mafi/qqpP8ezwWB+86IEGIXGYHF4gABKNKLQGCwODxDAiXh4navabb9d6YbOzvUqqf1crWm39cqxHtuxfd38WVULnxNFVpI1cV6T28pkDzu3Jjb6c5fjUWZdOyFkTnNQjNfqn6+1aycPe89fwv2QTChOmpTIBORwrE22IFCadNf9TveSXULDpkgeFC75g+BUftPJssjFUiDjTdsX1JzjdbBAMJkisuCR9BGs2TuVPgg0eVnMxdKTkklE7DQG+1/cU7JtM6h69XrvcdzOG4eTfrbSmQMAAA==';
  var FX_CSS =
    '@font-face{font-family:Cairo;font-style:normal;font-weight:400 800;font-display:swap;src:url(' + FX_CAIRO + ') format("woff2")}' +
    '#bzFxS1 .lr{display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%;background:none;border:0;' +
      'padding:9px 10px;border-radius:8px;color:#cfd8ea;font:400 11.5px Inter,system-ui,sans-serif;text-align:left;cursor:pointer}' +
    '#bzFxS1 .lr em{font-style:normal;font-size:8.5px;letter-spacing:.12em;text-transform:uppercase;color:#6f7c9e}' +
    '#bzFxS1 .lr.on{background:rgba(95,208,196,.12)}' +
    /* 2125: the current language is the one row that must never read dark-on-dark. The tint stays
       exactly as it is; the label is pinned to the teal, in colour and in the fill colour the app's
       own button rules use, so no later rule can put dark ink back on it. */
    /* 2127: every child of the selected row, not just the name - the small caps label is an em and
       was still painting dark. Both the colour and the fill colour, on whatever the row carries. */
    '#bzFxS1 .lr.on span,#bzFxS1 .lr.on em,#bzFxS1 .lr.on *{color:#5fd0c4!important;-webkit-text-fill-color:#5fd0c4!important}' +
    '#bzFxS1.rtl .lr{direction:rtl;text-align:right}' +
    '#bzFxS1.rtl .lr em{letter-spacing:normal;text-transform:none}' +
    /* the one flaw the File says a new screen must fix: a field that has focus looks focused */
    '#bzFxS1 #bzFxESlot input:focus,#bzFxS1 #bzFxPSlot input:focus{border-color:#5fd0c4!important}' +
    '#bzFxS1.rtl h1,#bzFxS1.rtl .sub,#bzFxS1.rtl .note,#bzFxS1.rtl .links{text-align:right}' +
    '#bzFxS1.rtl,#bzFxS1.rtl h1,#bzFxS1.rtl .sub,#bzFxS1.rtl .note,#bzFxS1.rtl .links{font-family:Cairo,system-ui,sans-serif}';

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
    'text-transform:uppercase!important;color:#7f8db0!important;margin:0 0 4px!important;padding:0!important';
  var F1_GO = 'box-sizing:border-box!important;display:flex!important;align-items:center!important;justify-content:center!important;' +
    'width:100%!important;height:44px!important;border-radius:12px!important;border:1px solid #2a3550!important;' +
    'background:#151d30!important;color:#e8ecf4!important;font:600 13px Inter,system-ui,sans-serif!important;' +
    'box-shadow:none!important;margin:0!important;letter-spacing:0!important;text-transform:none!important;padding:0!important';
  var F1_GOD = 'box-sizing:border-box!important;display:flex!important;align-items:center!important;justify-content:center!important;' +
    'width:100%!important;height:44px!important;border-radius:12px!important;border:1px solid #2a3550!important;' +
    'background:#151d30!important;color:#8fa0c8!important;font:600 13px Inter,system-ui,sans-serif!important;' +
    'box-shadow:none!important;margin:0!important;opacity:.55!important;padding:0!important';
  var F1_GB = 'box-sizing:border-box!important;display:flex!important;align-items:center!important;justify-content:center!important;' +
    'gap:9px!important;width:100%!important;height:46px!important;border-radius:12px!important;background:#fff!important;' +
    'color:#111!important;border:1px solid #fff!important;font:700 15px Inter,system-ui,sans-serif!important;' +
    'margin:0!important;padding:0!important;box-shadow:none!important;cursor:pointer!important';

  /* The robot with eyelids, exactly as the File draws them: the figure in a 92x90 box, the picture
     at full box height and centred, two lids per eye in the page colour, each lid half the eye plus
     a pixel so a lid pair shuts the eye. Both eyes shut together on one 2s loop; the right eye shuts
     once on its own about 0.6s after the page appears, which reads as a wink. */
  var ROB_CSS =
    '.bzBand:after{content:"";position:absolute;left:0;right:0;top:0;bottom:0;background:linear-gradient(to top,#0b0f1a 10%,rgba(11,15,26,.04) 100%)}' +
    '@keyframes bzFxLid{0%,92.5%{transform:scaleY(0)}94%{transform:scaleY(1)}99.5%{transform:scaleY(1)}100%{transform:scaleY(0)}}' +
    '@keyframes bzFxWinkLid{0%{transform:scaleY(0)}45%{transform:scaleY(1)}55%{transform:scaleY(1)}100%{transform:scaleY(0)}}' +
    '.bzFxRob{position:absolute;left:50%;bottom:var(--bzFigB,-25px);transform:translateX(-50%);width:var(--bzFig,120px);height:var(--bzFigH,115px);overflow:hidden;' +
      '-webkit-mask-image:linear-gradient(to bottom,#000 70.9%,rgba(0,0,0,0) 100%);' +
      'mask-image:linear-gradient(to bottom,#000 70.9%,rgba(0,0,0,0) 100%)}' +
    '.bzFxRob img{position:absolute;left:50%;bottom:0;transform:translateX(-50%);height:100%;width:auto;display:block;margin:0;max-width:none}' +
    '.bzFxEye{position:absolute;width:16.33%;height:16.33%;top:41.84%;overflow:visible}' +
    '.bzFxEyeL{left:25.46%}' +
    '.bzFxEyeR{left:58.16%}' +
    '.bzFxLid{position:absolute;left:-1px;right:-1px;height:60%;background:#090e1b;transform:scaleY(0);animation:bzFxLid 2s linear infinite}' +
    '.bzFxLid.up{top:-1px;transform-origin:top}' +
    '.bzFxLid.dn{bottom:-1px;transform-origin:bottom}' +
    '.bzFxEyeR.bzFxWink .bzFxLid{animation:bzFxWinkLid .34s ease-in-out 1 both}' +
    /* One figure on all five steps, the File's own: 92 by 90 in the band, dimmed. */
    '.bzFxRob.big{width:var(--bzFig,120px);height:var(--bzFigH,115px)}' +
    '@media (prefers-reduced-motion:reduce){.bzFxLid{animation:none;transform:scaleY(0)}}';

  /* The File's figure, exactly: a 92 by 90 box 4px above the bottom edge, the picture bottom-aligned
     at full box height and centred, the box masked so its last 29.1% fades, and four lids in #090e1b
     on the File's own percentages. */
  function fxRob(big, id, src) {
    return '<span class="bzFxRob' + (big ? ' big' : '') + '">' +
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

  /* A press answers at once. The moment the member presses Sign in with Google or the email
     form's Sign in, that button's own label reads "Signing in..." and stays there until the
     app's step 2 paints. Only the label is touched: the press itself is the app's own, exactly
     as it was, and nothing here goes near the auth path. */
  function fxSignText(btn, txt) {
    if (!btn) return;
    if (txt) {
      if (!btn.__fxLbl) btn.__fxLbl = btn.innerHTML;
      if (btn.textContent !== txt) btn.textContent = txt;
    } else if (btn.__fxLbl) {
      if (btn.textContent !== btn.__fxLbl) btn.innerHTML = btn.__fxLbl;
      btn.__fxLbl = null;
    }
  }
  function fxSignPress(btn, which) {
    if (!btn || btn.__fxPressWired) return;
    btn.__fxPressWired = 1;
    btn.addEventListener('pointerdown', function () {
      FX1.press = { btn: btn, which: which, t: (new Date()).getTime() };
      fxSignText(btn, 'Signing in...');
      /* The handoff starts here. The app signs in and reloads, and in the new document it has
         nothing of its own on screen until its own scripts boot. This flag carries page 1 into
         that document, so the member never sees an empty screen between the two. */
      try { sessionStorage.setItem('bzS1Hold', '1'); } catch (eH) {}
    }, true);
  }
  function fxSignDone() {
    var p = FX1.press;
    FX1.press = null;
    if (p && p.btn) fxSignText(p.btn, null);
  }

  /* The File names one flaw to fix rather than copy: a field with focus looks exactly like one
     without. The fix is the File's own accent on the border, and nothing else. */
  function fxFieldFocus(f) {
    if (!f) return;
    fxs(f, F1_FIELD.replace('border:1px solid #223050!important', 'border:1px solid #5fd0c4!important'));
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
    box.className = (FX_L === 'ar') ? 'rtl' : 'ltr';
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
    /* The File's own page: 18px margins, the body from 88 to 150, the heading and sub at its own
       gaps, the white Google button, the email door with its 44px tap, the note, the links, and the
       figure 92 by 90 at the bottom. Nothing here is my measurement. */
    /* 2123: the body starts under the languages control now, not under the old corner tab. */
    var S1B = '150px';
    var S1T = '138px';
    box.innerHTML =
      '<style>' + ROB_CSS + FX_CSS + '</style>' +
      '<div style="position:absolute;left:0;right:0;top:15px;padding:0 18px;display:flex;align-items:flex-end;justify-content:space-between">' +
        '<div style="display:flex;align-items:baseline;gap:7px">' +
          '<span style="font:700 8.5px Inter,system-ui,sans-serif;letter-spacing:.18em;color:#7f8db0">STEP</span>' +
          '<b style="font:800 44px Inter,system-ui,sans-serif;line-height:.8;letter-spacing:-.03em;color:#e8ecf4">0<i style="font-style:normal;color:#5fd0c4">1</i></b>' +
        '</div>' +
        (wm ? '<span style="display:inline-block;height:15px;width:73px;opacity:.92;margin-bottom:5px">' +
          wm.replace('<svg ', '<svg style="height:15px;width:100%;display:block" ') + '</span>' : '') +
      '</div>' +
      '<div style="position:absolute;left:18px;right:84px;top:62px;display:flex;gap:5px">' + bars + '</div>' +
      /* 2123: the languages control moves out of the corner to the right-hand end of the band under
         the progress line, right-aligned with the wordmark, and the whole control grows with its
         word: 9px becomes 11.5px, the triangle keeps its proportion, and the tap box grows from 44
         to 48 so the target grows with what the eye sees. Same colour, same triangle. */
      '<button type="button" id="bzFxLangTab" style="position:absolute;right:18px;top:82px;height:48px;display:inline-flex;' +
        'align-items:center;gap:5px;background:none;border:0;padding:0;color:#8fa0c8;font:600 11.5px Inter,system-ui,sans-serif;' +
        'letter-spacing:.04em;cursor:pointer;z-index:10">' +
        '<span>' + (FX_L === 'ar' ? '\u0627\u0644\u0644\u063a\u0629' : 'languages') + '</span>' +
        '<i style="width:0;height:0;border-left:4px solid transparent;border-right:4px solid transparent;' +
        'border-top:5px solid #5fd0c4;display:inline-block"></i></button>' +
      '<div id="bzFxS1Body" style="position:absolute;left:18px;right:18px;top:' + S1T + ';bottom:' + S1B + ';overflow-y:auto;overflow-x:hidden">' +
        '<div id="bzFxS1Inner" style="width:100%">' +
        '<h1 style="font:800 16px/1.25 Inter,system-ui,sans-serif;letter-spacing:-.01em;margin:0 0 3px;color:#e8ecf4">' + fxT('Sign in to open your office.') + '</h1>' +
        '<p class="sub" style="font:400 11.5px/1.4 Inter,system-ui,sans-serif;color:#8fa0c8;margin:0 0 2px">' + fxS1Sub() + '</p>' +
        '<div id="bzFxG2" style="margin:0"><div id="bzFxGSlot" style="margin:0"></div></div>' +
        '<div id="bzFxG3" style="margin:0">' +
          '<div style="text-align:center;margin:0">' +
            '<button type="button" id="bzFxDoor" style="display:inline-flex;align-items:center;justify-content:center;' +
              'background:none;border:0;color:#7f8db0;font:400 11.5px Inter,system-ui,sans-serif;letter-spacing:.02em;' +
              'text-decoration:underline;padding:0;height:44px;cursor:pointer">' + fxT('Sign in with email') + '</button>' +
          '</div>' +
          '<div id="bzFxForm" style="display:none;flex-direction:column;gap:8px;margin:10px 0 0">' +
            '<div><div id="bzFxESlot"><div id="bzFxELbl"></div></div></div>' +
            '<div><div id="bzFxPSlot"><div id="bzFxPLbl"></div></div></div>' +
            '<div id="bzFxGoSlot"></div>' +
            '<div id="bzFxErrSlot"></div>' +
          '</div>' +
        '</div>' +
        '<p class="note" style="font:400 10.4px/1.5 Inter,system-ui,sans-serif;color:#8fa0c8;margin:0;white-space:nowrap">' + fxT('One account per office. Signing in again later brings you back to this one.') + '</p>' +
        '<div class="links" style="display:flex;gap:9px;align-items:center;font:400 11px Inter,system-ui,sans-serif;color:#7f8db0;margin:16px 0 0">' +
          '<a href="/privacy.html" target="_blank" rel="noopener" style="color:#7f8db0;text-decoration:none">' + fxT('Privacy') + '</a>' +
          '<span style="color:#7f8db0">&middot;</span>' +
          '<a href="/connect.html" target="_blank" rel="noopener" style="color:#7f8db0;text-decoration:none">' + fxT('How to connect') + '</a>' +
        '</div>' +
      '</div></div>' +
      /* 2123: the list is an overlay now, hung under the languages control and above the page, so
         opening or closing it moves nothing at all - not the copy, not the scroll, nothing. Its top
         is taken from the control's own box in fxS1Fit, so it sits right under it on any phone. */
      '<div id="bzFxLangPanel" style="position:absolute;right:18px;top:132px;width:200px;z-index:30;display:none;' +
        /* 2126: fully opaque - nothing from the page behind shows through the list. The rows carry
           only their own tint, and that tint now composites against this solid panel, not the page. */
        'background:#0c1120;border:1px solid #223050;border-radius:12px;padding:6px;' +
        'box-shadow:0 14px 30px rgba(0,0,0,.55);max-height:calc(100% - 300px);overflow-y:auto;overflow-x:hidden"></div>' +
      '<div class="bzBand" style="position:absolute;left:0;right:0;bottom:0;height:130px;pointer-events:none;overflow:visible">' +
        (wm ? '<span style="position:absolute;left:-24px;bottom:6px;width:240px;height:49.3px;opacity:.06;display:block">' +
          wm.replace('<svg ', '<svg style="width:100%;height:100%;display:block" ') + '</span>' : '') +
        fxRob(1, 'bzFxRob1', '') +
      '</div>';
    /* A page can be drawn before its body exists: during the handoff the new document has no body
       for the first moments, and waiting for one is exactly the empty screen this page is here to
       cover. A fixed box hangs off the document element just as well. */
    (document.body || document.documentElement).appendChild(box);
    var door = box.querySelector('#bzFxDoor'), form = box.querySelector('#bzFxForm');
    if (door && form) door.addEventListener('click', function () {
      FX1.open = !FX1.open;
      form.style.display = FX1.open ? 'flex' : 'none';
      /* The page is the File's own stack with the File's own air; the form opens inside it and
         the small print and the links follow it down. The body's bottom stays where it is. */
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
        html += '<button type="button" class="lr' + (on ? ' on' : '') + '" data-lang="' + codes[q] + '">' +
          '<span>' + (FX_LANG_NAME[codes[q]] || codes[q]) + '</span>' +
          '<em>' + (FX_LANG_EN[codes[q]] || codes[q]) + '</em></button>';
      }
      row.innerHTML = html;
      var tab = box.querySelector('#bzFxLangTab');
      if (tab) {
        tab.addEventListener('click', function () {
          var open = (row.style.display === 'none' || !row.style.display);
          row.style.display = open ? 'block' : 'none';
          /* The list is in the page's own flow: opening it moves the body down by its height so
             nothing is covered, and closing it puts the body back exactly where it was. */
          var b = document.getElementById('bzFxS1Body');
          if (b) { if (open) { b.scrollTop = 0; } else { b.scrollTop = 0; } }
          if (b) b.style.scrollbarWidth = 'none';
          if (b) { try { b.style.setProperty('scrollbar-width', 'none'); } catch (eS) {} }

        });
      }
      Array.prototype.forEach.call(row.querySelectorAll('[data-lang]'), function (it) {
        it.addEventListener('click', function () {
          var code = it.getAttribute('data-lang');
          try { if (typeof window.__bzApplyLang === 'function') window.__bzApplyLang(code); } catch (eL) {}
          /* 2128: a choice made here is the same choice the office reads - one store, bz2lang. */
          try { setLang(code); } catch (eSL) {}
          FX_L = code;
          try { var b0 = document.getElementById('bzFxS1'); if (b0 && b0.parentNode) { fxS1Restore(); b0.parentNode.removeChild(b0); } } catch (eB) {}
          fxTick();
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


  /* Step 1 is the same page as the rest and has to fit the same phones: its top and its foot band
     follow the visible height, and if the copy is still taller than the room it is compressed as
     one block, so the links at the bottom are never cut. */

  /* One blink for the whole app: every lid is put on the same wall clock, so the figure blinks on
     the same beat and in the same phase on all five pages instead of starting its own cycle when
     its page was drawn. */
  function fxBlinkSync(box) {
    if (!box) return;
    var clk = (window.performance && performance.now) ? performance.now() : Date.now();
    var target = clk % 2000;
    var lids = box.querySelectorAll('.bzFxLid');
    for (var i = 0; i < lids.length; i++) {
      var l = lids[i];
      if (!l.__bzSync) {
        l.__bzSync = 1;
        l.style.setProperty('animation-delay', '-' + Math.round(target) + 'ms', 'important');
        continue;
      }
      var anim = null;
      try { anim = l.getAnimations ? l.getAnimations()[0] : null; } catch (eA) {}
      if (!anim || anim.currentTime == null) continue;
      /* The figure is drawn, then moved into its page, and that restarts the animation. The phase
         is therefore re-locked on every pass against one shared clock, so all five pages blink on
         the same beat in the same phase however their figures were rebuilt. */
      var cur = ((anim.currentTime % 2000) + 2000) % 2000;
      var adj = (target - cur + 2000) % 2000;
      if (adj > 1000) adj -= 2000;
      if (Math.abs(adj) > 40) {
        /* Put the running animation itself on the shared clock: its own time becomes the wall
           clock's phase, so every page blinks together and stays together. */
        try { anim.currentTime = Math.round(target); } catch (eT) {
          var d = parseFloat(l.style.animationDelay || '0');
          l.style.setProperty('animation-delay', Math.round(d - adj) + 'ms', 'important');
        }
      }
    }
  }




  /* The build the page really loaded: the query on the layer's own script tag, read from the DOM.
     Nothing is remembered or guessed - if the tag is not there, nothing is printed. */
  function fxBuildLabel() {
    try {
      var tags = document.querySelectorAll('script[src]');
      for (var i = 0; i < tags.length; i++) {
        var src = String(tags[i].getAttribute('src') || '');
        if (!/bz-steps-v2\.js/.test(src)) continue;
        var m = src.match(/[?&]v=([^&]+)/);
        if (m && m[1]) return decodeURIComponent(m[1]).slice(0, 24);
      }
    } catch (e) {}
    return '';
  }
  function fxBuildTag(box) {
    if (!box) return;
    var v = fxBuildLabel();
    var tag = box.querySelector('#bzFxVer');
    if (!v) { if (tag) tag.parentNode.removeChild(tag); return; }
    if (!tag) {
      tag = document.createElement('div');
      tag.id = 'bzFxVer';
      tag.setAttribute('style', 'position:absolute;left:18px;bottom:3px;z-index:6;pointer-events:none;' +
        'font:400 8px/1 Inter,system-ui,sans-serif;letter-spacing:.08em;color:#3d4a66');
      box.appendChild(tag);
    }
    var txt = 'build ' + v;
    if (tag.textContent !== txt) tag.textContent = txt;
  }

  function fxS1Fit(box) {
    if (!box) return;
    var H = box.clientHeight || window.innerHeight || 736;
    var k = fxClamp(H / 736, 0.52, 1.2);
    /* The languages control has its own place above the title, so the body starts under it. */
    var top = Math.max(80, Math.round(138 * k));
    var bot = Math.round(150 * fxClamp(H / 736, 0.5, 1.06));
    var b = box.querySelector('#bzFxS1Body');
    if (b) {
      b.style.setProperty('top', top + 'px', 'important');
      b.style.setProperty('bottom', bot + 'px', 'important');
    }
    /* 2123: the list hangs under the languages control, measured from the control's own box. */
    try {
      var tb = box.querySelector('#bzFxLangTab'), lp = box.querySelector('#bzFxLangPanel');
      if (tb && lp) {
        var tr = tb.getBoundingClientRect(), br = box.getBoundingClientRect();
        lp.style.setProperty('top', Math.round(tr.bottom - br.top + 2) + 'px', 'important');
        lp.style.setProperty('right', '18px', 'important');
      }
    } catch (eLP) {}
    /* The small print is one line on a 414 page; on a narrower phone it wraps instead of running
       off the edge, and the fit below absorbs the extra line. */
    var note = box.querySelector('#bzFxS1 .note');
    if (note) note.style.setProperty('white-space', (box.clientWidth < 402 ? 'normal' : 'nowrap'), 'important');
    var inner = box.querySelector('#bzFxS1Inner');
    if (inner) inner.style.removeProperty('zoom');
    if (b && inner && b.scrollHeight > b.clientHeight + 1) {
      var z = 1;
      for (var i = 0; i < 3; i++) {
        if (b.scrollHeight <= b.clientHeight + 1) break;
        z = Math.max(0.62, Math.round(z * (b.clientHeight / Math.max(1, b.scrollHeight)) * 100) / 100);
        inner.style.setProperty('zoom', String(z), 'important');
      }
    }
    /* The figure is the same figure on every page: the same size, the same distance past the
       bottom edge and the same blink, computed from the same numbers as pages 2 to 5. */
    var footB = Math.round(124 * fxClamp(H / 736, 0.46, 1.06));
    var figH = Math.round(Math.max(40, footB - 6));
    var figW = Math.round(figH * (122.5 / 115));
    box.style.setProperty('--bzFig', figW + 'px');
    box.style.setProperty('--bzFigH', Math.round(figW * (115 / 122.5)) + 'px');
    var rob = box.querySelector('.bzFxRob');
    if (rob) {
      rob.style.setProperty('bottom', '2px', 'important');
      rob.style.setProperty('height', Math.round(figW * (115 / 122.5)) + 'px', 'important');
      rob.style.setProperty('width', figW + 'px', 'important');
    }
    fxBlinkSync(box);
    fxBuildTag(box);
  }

  /* The app's own Google control. Page 1 carries that control inside it, so page 1 is only drawn
     once the app has it: after a sign-out the app rebuilds its own sign-in page and the control is
     not there for a moment, and a page 1 drawn then is a page 1 with no Google button and its
     spacing collapsed around the hole. */
  function fxGsiNode() {
    try {
      var g = document.getElementById('bzGsiWrap');
      var gb = g ? g.querySelector('button, div[role="button"], a') : document.getElementById('bzGsiOwn');
      if (gb) { var r = gb.getBoundingClientRect(); if (r.width > 40 && r.height > 10) return gb; }
      var all = document.querySelectorAll('button, div[role="button"], iframe');
      for (var i = 0; i < all.length; i++) {
        var n = all[i];
        if (n.closest && n.closest('#bzFxS1')) continue;
        var t = (n.textContent || '') + ' ' + (n.getAttribute('aria-label') || '') + ' ' + (n.id || '');
        if (!/google/i.test(t)) continue;
        var b = n.getBoundingClientRect();
        if (b.width > 40 && b.height > 10) return n;
      }
    } catch (e) {}
    return null;
  }
  /* While the layer waits for the app's own sign-in page to come back together, that page is the
     page: it is never left switched off behind an empty layer. */
  function fxGateShow() {
    ['gate', 'bzS2', 'xGate', 'gS1'].forEach(function (id) {
      var e = el(id);
      if (!e) return;
      fxDrop(e, 'opacity'); fxDrop(e, 'pointer-events');
    });
  }

  /* Page 1's own controls. Built here, once, and owned by the layer: the Google button, the
     email field, the password field and the Sign in button. Each press calls the app's own
     sign-in, so the app still performs it and the member's account is the app's account. */
  /* The error line under the layer's Sign in, painted the moment the app's answer comes back. */
  function fxS1PaintErr() {
    try {
      var e = document.getElementById('bzFxErr');
      if (!e) return;
      var t = String(FX1.err || '').replace(/\s+/g, ' ').trim();
      if ((e.textContent || '') !== t) e.textContent = t;
      e.style.display = t ? 'block' : 'none';
    } catch (e2) {}
    try { if (FX1.press) fxSignDone(); } catch (e3) {}
  }

  /* The member's email and password go to the app's own sign-in function. The app's own button
     makes the account when the address is new (one press signs up or signs in), so when the
     service refuses the pair that same create is asked for here, through the app's own create
     call - without it a new member could not sign up from page 1 at all. */
  function fxSignInGo(email, pw) {
    var em = String(email || '').trim(), p = String(pw || '');
    if (!em || !p) { FX1.err = 'Enter your email and password.'; fxS1PaintErr(); return; }
    var sf = apiFn('signIn');
    if (!sf) {
      /* A build with no sign-in function: the app's own fields and its own button are the only way
         in, so those are used. On a build that publishes the function, no app node is touched. */
      try {
        fxS1Mirror(ei, pi, null, null);
        var realB = document.getElementById('bzS2go');
        if (realB && !realB.disabled) realB.click();
      } catch (e1) { FX1.err = fxAuthWords(e1); fxS1PaintErr(); }
      return;
    }
    var pr;
    try { pr = sf.call(window.__bzApi, em, p); } catch (e0) { FX1.err = fxAuthWords(e0); fxS1PaintErr(); return; }
    if (!pr || typeof pr.then !== 'function') return;
    pr.catch(function (e) {
      var c = String((e && (e.code || e.message)) || e || '');
      if (/invalid-credential|user-not-found|wrong-password|invalid-login-credentials/.test(c) &&
          typeof window.__bzCreateAccount === 'function') {
        return window.__bzCreateAccount(em, p);
      }
      throw e;
    }).catch(function (e) {
      FX1.err = fxAuthWords(e);
      try { FX1.press = null; } catch (e2) {}
      fxS1PaintErr();
    });
  }

  function fxS1UI(box, gNode, appE, appP, appB) {
    var q = function (id) { return box.querySelector('#' + id); };
    var gslot = q('bzFxGSlot'), eslot = q('bzFxESlot'), pslot = q('bzFxPSlot'), goslot = q('bzFxGoSlot');
    var errslot = q('bzFxErrSlot');
    if (!gslot || !eslot || !pslot || !goslot) return { e: null, p: null, go: null, err: null };
    var out = {};
    /* Google */
    var gb2 = gslot.querySelector('#bzFxGbtn');
    if (!gb2) {
      gslot.innerHTML = '';
      gb2 = document.createElement('button');
      gb2.type = 'button';
      gb2.id = 'bzFxGbtn';
      gb2.textContent = fxT('Sign in with Google');
      gb2.addEventListener('click', function () {
        FX1.press = { btn: gb2, which: 'google', t: (new Date()).getTime() };
        FX1.err = '';
        fxSignText(gb2, 'Signing in...');
        try { sessionStorage.setItem('bzS1Hold', '1'); } catch (eH) {}
        /* The app's own Google sign-in, called as a function; the app's own control is pressed
           only on a build that does not publish it. */
        var gf = apiFn('googleSignIn');
        if (gf) {
          try {
            var gp = gf.call(window.__bzApi);
            if (gp && gp.catch) gp.catch(function (eG) { FX1.err = fxAuthWords(eG); fxS1PaintErr(); });
          } catch (eG2) { FX1.err = fxAuthWords(eG2); fxS1PaintErr(); }
        } else { try { if (gNode) gNode.click(); } catch (eG3) {} }
      });
      gslot.appendChild(gb2);
    }
    fxs(gb2, F1_GB);
    /* Email */
    var lab1 = eslot.querySelector('label');
    if (!lab1) {
      eslot.innerHTML = '<label for="bzFxE" style="display:block;margin:0 0 4px"></label>';
      lab1 = eslot.querySelector('label');
    }
    lab1.textContent = fxT('Email');
    fxs(lab1, F1_LBL);
    var ei = eslot.querySelector('input');
    if (!ei) {
      ei = document.createElement('input');
      ei.id = 'bzFxE';
      ei.type = 'email';
      ei.autocomplete = 'username';
      ei.setAttribute('autocapitalize', 'none');
      ei.setAttribute('spellcheck', 'false');
      eslot.appendChild(ei);
    }
    fxs(ei, F1_FIELD);
    /* Password */
    var lab2 = pslot.querySelector('label');
    if (!lab2) {
      pslot.innerHTML = '<label for="bzFxP" style="display:block;margin:0 0 4px"></label>';
      lab2 = pslot.querySelector('label');
    }
    lab2.textContent = fxT('Password');
    fxs(lab2, F1_LBL);
    var pi = pslot.querySelector('input');
    if (!pi) {
      pi = document.createElement('input');
      pi.id = 'bzFxP';
      pi.type = 'password';
      pi.autocomplete = 'current-password';
      pslot.appendChild(pi);
    }
    fxs(pi, F1_FIELD);
    /* Sign in */
    var gob = goslot.querySelector('#bzFxGo');
    if (!gob) {
      goslot.innerHTML = '';
      gob = document.createElement('button');
      gob.type = 'button';
      gob.id = 'bzFxGo';
      gob.textContent = fxT('Sign in');
      gob.addEventListener('click', function () {
        FX1.press = { btn: gob, which: 'email', t: (new Date()).getTime() };
        FX1.err = '';
        fxSignText(gob, 'Signing in...');
        try { sessionStorage.setItem('bzS1Hold', '1'); } catch (eH) {}
        /* The member's own words go to the app's own sign-in call. */
        fxSignInGo(ei.value, pi.value);
      });
      goslot.appendChild(gob);
    }
    fxs(gob, F1_GB);
    /* Errors: the app's own words, shown under the layer's button. */
    var err = errslot ? errslot.querySelector('#bzFxErr') : null;
    if (errslot && !err) {
      errslot.innerHTML = '';
      err = document.createElement('div');
      err.id = 'bzFxErr';
      errslot.appendChild(err);
    }
    if (err) {
      var t = FX1.err ? String(FX1.err) : '';
      if (!t) { try { if (window.__bzApi && typeof window.__bzApi.signInError === 'function') t = String(window.__bzApi.signInError() || ''); } catch (eA1) {} }
      if (!t) { try { t = (typeof window.__bzGateErr === 'function') ? String(window.__bzGateErr() || '') : ''; } catch (eE) {} }
      t = t.replace(/\s+/g, ' ').trim();
      if ((err.textContent || '') !== t) err.textContent = t;
      err.style.display = t ? 'block' : 'none';
    }
    /* The layer's own button follows its own two fields; the app's fields are not written at all
       on a build that publishes its sign-in function. */
    var sync = function () {
      var both = !!String(ei.value || '').trim() && !!String(pi.value || '');
      if (both) { if (gob.hasAttribute('disabled')) gob.removeAttribute('disabled'); fxs(gob, F1_GB); }
      else { if (!gob.hasAttribute('disabled')) gob.setAttribute('disabled', ''); fxs(gob, F1_GOD); }
    };
    var clearErr = function () { if (FX1.err) { FX1.err = ''; fxS1PaintErr(); } };
    if (!ei.__fxSync) { ei.__fxSync = 1; ei.addEventListener('input', sync); ei.addEventListener('change', sync); ei.addEventListener('input', clearErr); }
    if (!pi.__fxSync) { pi.__fxSync = 1; pi.addEventListener('input', sync); pi.addEventListener('change', sync); pi.addEventListener('input', clearErr); }
    sync();
    out.e = ei; out.p = pi; out.go = gob; out.err = err;
    return out;
  }
  /* The member's values go to the app's own fields, and the app is told they changed, so its own
     sign-in reads exactly what was typed here. */
  function fxS1Mirror(ei, pi, appE0, appP0) {
    /* The app rebuilds its own sheet, so its fields are looked up fresh every time: a reference
       kept from the first pass points at a node that is no longer in the document. */
    var appE = null, appP = null;
    try { appE = document.getElementById('bzS2e'); appP = document.getElementById('bzS2p'); } catch (e0) {}
    if (!appE) appE = appE0;
    if (!appP) appP = appP0;
    try {
      if (appE && ei && appE.value !== ei.value) {
        appE.value = ei.value;
        appE.dispatchEvent(new Event('input', { bubbles: true }));
        appE.dispatchEvent(new Event('change', { bubbles: true }));
      }
    } catch (e1) {}
    try {
      if (appP && pi && appP.value !== pi.value) {
        appP.value = pi.value;
        appP.dispatchEvent(new Event('input', { bubbles: true }));
        appP.dispatchEvent(new Event('change', { bubbles: true }));
      }
    } catch (e2) {}
  }

  function fxS1On() {
    /* A member with a session never sees page 1, whatever the app's screen is doing. */
    if (fxSession() === true) {
      if (document.getElementById('bzFxS1')) { try { fxS1Off(); } catch (eS1) {} }
      return;
    }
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
    /* The page's own controls. Page 1 does not carry the app's: it builds its own Google
       button, its own email and password fields and its own Sign in button, and the app's own
       nodes stay where they are, behind the layer. A press on the layer's control hands the
       member's values to the app and lets the app do the signing in. */
    var own = fxS1UI(box, g || gb, e, p, b);
    e = own.e; p = own.p; b = own.go;
    var er2 = own.err;
    if (er2) {
      fxp(er2, 'margin', '0');
      fxp(er2, 'font', '600 11px/1.4 Inter,system-ui,sans-serif');
      fxp(er2, 'text-align', 'center');
      fxp(er2, 'color', '#ffb86b');
      fxp(er2, 'padding', '2px 0 0');
    }
    var ps = q('bzFxPSlot');
    if (ps) { fxp(ps, 'position', 'relative'); fxp(ps, 'display', 'block'); }
    [e, p].forEach(function (f) {
      if (!f) return;
      if (!f.__fxFocusWired) {
        f.__fxFocusWired = 1;
        f.addEventListener('focus', function () { fxFieldFocus(f); });
        f.addEventListener('blur', function () { fxs(f, F1_FIELD); });
      }
      if (document.activeElement === f) fxFieldFocus(f);
    });
    if (!box.__fxsWired) {
      box.__fxsWired = 1;
      ['input', 'change', 'keyup'].forEach(function (ev) {
        box.addEventListener(ev, function () { fxS1Gate(); }, true);
      });
    }
    fxS1Gate();
    if (FX1.press) {
      var pr = FX1.press;
      var errTxt = er ? String(er.textContent || '').replace(/\s/g, '') : '';
      if ((new Date()).getTime() - pr.t > 8000 || errTxt) fxSignDone();
      else if (pr.btn && pr.btn.parentNode) fxSignText(pr.btn, 'Signing in...');
    }
    var rob = document.getElementById('bzFxRob1');
    if (rob) { var src = fxRobotSrc(); if (src && rob.getAttribute('src') !== src) rob.setAttribute('src', src); }
    if (!FX1.box) FX1.box = box;
    try { fxS1Fit(box); } catch (eF) {}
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
      /* Step 2's tiles and its consent are the layer's own: the app's nodes stay behind the
         layer, and a press calls the app's own pick and consent so the choice is really made. */
      slots: {},
      next: 'xAx', back: 'xBk', skip: 'bzSkip', nextLabel: 'Next' },
    3: { title: 'Copy this message.', sub: 'Send it to your AI agent, then press Next.',
      body: '<div id="p3m"></div><div id="p3c" style="margin-top:8px"></div>',
      /* Step 3's message box and Copy are the layer's own: the text is the app's own message,
         and Copy copies it and tells the app it was copied. */
      slots: {},
      next: 'bz5next', back: 'bz5back', nextLabel: 'Next' },
    4: { title: 'Your API key.', sub: 'Make the key your agent uses to reach this office.',
      body: '<div id="p4g"></div><div id="p4k" style="margin-top:9px"></div>' +
            '<div id="p4c" style="margin-top:8px"></div><div id="p4h" style="margin-top:8px;font-size:10.5px;line-height:1.2"></div>',
      /* Step 4's Generate, key box, Copy and hint are the layer's own. */
      slots: {},
      next: 'bz5knext', back: 'bz5kback', nextLabel: 'Next' },
    5: { title: 'Name your office.', sub: 'Pick your username, the name people see, and your boss.',
      body: '<div class="lbl">Username</div><div id="p5u"></div><div id="p5uh" style="margin-top:5px"></div><div id="p5av"></div>' +
            '<div class="lbl" style="margin-top:11px">Botzaar name</div><div id="p5n"></div>' +
            '<div id="p5nh" style="margin-top:5px"></div><div id="p5e"></div>' +
            '<div class="lbl" style="margin-top:11px">Boss</div><div id="p5f"></div><div id="p5g" style="margin-top:5px"></div><div id="p5h" style="margin-top:6px"></div>',
      /* Step 5's two fields are the layer's own; the app's stay behind the layer and are kept in
         step with them, so the app's own check and claim still run on what was typed. The boss
         figures are still the app's canvases - its own artwork - and are listed as such. */
      /* v2142-1: '#bz5uHint' is out of the p5uh slot list. The app was copying its own
         hint string into that element before the engine translated the parent, which is
         where the English kept coming from; bz-five.js writes the Arabic there itself
         (v2141-1), so one writer is enough. */
      /* 2162: the username rule sits under the username field. bz-five.js writes it on the
         username's own group (#bzNameHint, attached to #xGi); it was being slotted under the
         Botzaar name, so the username field had no rule line at all in Arabic. */
      slots: { p5uh: ['#bzNameHint'], p5nh: [],
               p5e: ['#bzNameErr'], p5f: ['#xFb', '#xFg'], p5g: ['#xGah'], p5h: ['#xGn'] },
      next: 'xGb', back: 'xGk', nextLabel: 'Enter office' }
  };

  var PN_CSS =
    '#bzFxPn,#bzFxPn *{box-sizing:border-box}' +
    '#bzFxPn{position:fixed!important;left:0;top:0;right:0;bottom:0;z-index:2147483001!important;background:#0b0f1a!important;' +
      'color:#e8ecf4;overflow:hidden;font-family:Inter,system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;' +
      '-webkit-font-smoothing:antialiased;text-align:left;line-height:normal}' +
    '#bzFxPn h1{font-size:16px;font-weight:800;line-height:1.25;margin:0 0 3px;letter-spacing:-.01em;color:#e8ecf4}' +
    '#bzFxPn .sub{font-size:11.5px;line-height:1.4;color:#8fa0c8;margin:0 0 2px}' +
    /* 2134: the step number is drawn by the stylesheet, not typed into the page. The translation pass was
       replacing the leading zero with a hyphen (the dictionary carries "0" -> "-"), so every Arabic step
       read "3-" instead of "03". Content that comes from a rule cannot be translated, so the two digits
       stay exactly the digits the step machine hands in, in every language. */
    /* 2134: a counter that would rest on a dash is drawn from its resolved number instead. */
    '#xCn b[data-bzv]{font-size:0!important}' +
    '#xCn b[data-bzv]::before{content:attr(data-bzv);font-size:18px;font-style:normal}' +
    '#bzFxPn .bzNum::before{content:attr(data-d0)}' +
    '#bzFxPn .bzNum::after{content:attr(data-d1);color:#5fd0c4;font-style:normal}' +
    '#bzFxPn .lbl{font-size:9px;letter-spacing:.14em;text-transform:uppercase;color:#7f8db0;font-weight:700;margin:0 0 5px}' +
    '#bzFxPn .sendnote{font-size:9.5px;line-height:1.32;color:#cfd8ea;margin:10px 0 4px}' +
    '#bzFxPn #gCons label{display:flex!important;gap:7px!important;align-items:flex-start!important;font-size:9.3px!important;' +
      'line-height:1.32!important;color:#fff!important;cursor:pointer!important;margin:0!important;background:none!important;border:0!important;padding:0!important}' +
    '#bzFxPn #gChk{-webkit-appearance:none!important;appearance:none!important;box-sizing:border-box!important;' +
      'width:15px!important;height:15px!important;flex:0 0 15px!important;margin:1px 0 0!important;border-radius:4px!important;' +
      'background:#0c1120;border:1px solid #223050;position:relative}' +
    '#bzFxPn #xAsI,#bzFxPn #xAsM{width:100%!important;max-width:100%!important;margin:0!important}' +
    '#bzFxPn #bz5msgw{width:100%!important;max-width:100%!important;height:157px!important;max-height:157px!important;' +
      'overflow-y:auto!important;overflow-x:hidden!important;scrollbar-width:none!important;-ms-overflow-style:none!important;' +
      '-webkit-overflow-scrolling:touch!important}' +
    '#bzFxPn #bz5msgw::-webkit-scrollbar{width:0!important;height:0!important;display:none!important}' +
    '#bzFxPn #bz5msg{overflow-y:visible!important;scrollbar-width:none!important}' +
    '#bzFxPn #bz5msg{height:157px!important;max-height:157px!important}' +
    '#bzFxPn #bz5copy{height:38px!important;width:100%!important;border-radius:12px!important;background:#5fd0c4!important;' +
      'border:1px solid #5fd0c4!important;color:#04120f!important;font-size:13px!important;font-weight:700!important}' +
    '#bzFxPn #bz5khint,#bzFxPn #bz5uHint,#bzFxPn #bzNameHint,#bzFxPn #xGe{font-size:9.5px!important;line-height:1.35!important;color:#6f7c9e!important}' +
    /* 2162: one rule line on this step, and it is the one in the username slot. The duplicate
       the app keeps inside its own gate is never painted in the layer. */
    '#bzFxPn #bz5uHint{display:none!important}' +
    '#bzFxPn #bzNameErr{font-size:9.5px!important;line-height:1.35!important;color:#ffb86b!important;margin-top:4px!important}' +
    '#bzFxPn #xGi,#bzFxPn #xGnm{width:100%!important;max-width:100%!important;height:38px!important;border-radius:12px!important;' +
      'background:#0c1120!important;border:1px solid #223050!important;color:#e8ecf4!important;font-size:13.5px!important;padding:0 12px!important}' +
    '#bzFxPn #xGi:focus,#bzFxPn #xGnm:focus{border-color:#5fd0c4!important;box-shadow:0 0 0 2px rgba(95,208,196,.28)!important;outline:none!important}' +
    '#bzFxPn #p5f{display:grid;grid-template-columns:1fr 1fr;gap:8px}' +
    /* Step 2's own tiles and consent */
    '#bzFxPn .bz2grid{display:grid;grid-template-columns:1fr 1fr;gap:6px}' +
    /* Step 3's own message box and Copy */
    '#bzFxPn #bz3box{box-sizing:border-box;width:100%;max-height:150px;overflow-y:auto;overflow-x:hidden;white-space:pre-wrap;' +
      '-webkit-overflow-scrolling:touch;overscroll-behavior:contain;' +
      'background:#0c1120;border:1px solid #223050;border-radius:12px;padding:9px 10px;color:#5fd0c4;' +
      'font:400 9px/1.45 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;text-align:left;' +
      'scrollbar-width:thin;scrollbar-color:#3a4a6e #0c1120}' +
    '#bzFxPn #bz3box::-webkit-scrollbar{width:8px}' +
    '#bzFxPn #bz3box::-webkit-scrollbar-track{background:#0c1120;border-radius:6px}' +
    '#bzFxPn #bz3box::-webkit-scrollbar-thumb{background:#3a4a6e;border-radius:6px}' +
    '#bzFxPn #bz3copy{box-sizing:border-box;width:100%;height:36px;border-radius:12px;background:#5fd0c4;' +
      'border:1px solid #86f2e4;color:#04120f;font:700 12.5px Inter,system-ui,sans-serif;cursor:pointer}' +
    '#bzFxPn #bz3copy.done{background:#0f1626;border-color:#222d45;color:#5a6788}' +
    /* Step 4's own Generate, key box, Copy and hint */
    '#bzFxPn #bz4gen,#bzFxPn #bz4copy{box-sizing:border-box;width:100%;height:36px;border-radius:12px;' +
      'background:#5fd0c4;border:1px solid #86f2e4;color:#04120f;font:700 12.5px Inter,system-ui,sans-serif;cursor:pointer}' +
    '#bzFxPn #bz4copy{background:#0f1626;border-color:#2a3550;color:#8fa0c8}' +
    '#bzFxPn #bz4copy.done{background:#0f1626;border-color:#222d45;color:#5a6788}' +
    '#bzFxPn #bz4key{box-sizing:border-box;width:100%;max-height:120px;overflow:auto;word-break:break-all;' +
      'background:#0c1120;border:1px solid #223050;border-radius:12px;padding:10px 11px;color:#5fd0c4;' +
      'font:400 10px/1.45 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;text-align:left}' +
    '#bzFxPn #bz4key.empty{color:#7f8db0}' +
    '#bzFxPn .bz2t{display:flex;align-items:center;gap:9px;height:var(--bz2h,44px)!important;min-height:var(--bz2h,44px)!important;max-height:var(--bz2h,44px)!important;padding:0 12px;box-sizing:border-box;' +
      'width:100%;border:1px solid #2f3d5e;background:#0c1120;border-radius:10px;color:#e8ecf4;' +
      'font-family:Inter,system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;text-align:left;overflow:hidden;cursor:pointer}' +
    '#bzFxPn .bz2t:disabled{opacity:.5;cursor:default}' +
    '#bzFxPn .bz2t.on{border-color:#5fd0c4!important}' +
    /* 2121: a tapped soon tile takes a light red frame and a light red label - its own state, not
       the teal selection. Border and label only: no fill, no size, nothing moves. */
    '#bzFxPn .bz2t.bzsoon{border-color:#ff8a8a!important}' +
    /* The message that takes the consent row's place while a soon tile is chosen. */
    '#bzFxPn #bz2soonmsg{border:1px solid #ff8a8a!important;border-radius:10px!important;background:#0c1120!important;' +
      'color:#ff8a8a!important;font:400 10px/1.35 Inter,system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif!important;' +
      'padding:8px 10px!important;margin-top:10px!important;text-align:left!important;display:none}' +
    '#bzFxPn .bz2t .ic{width:29.5px;height:29.5px;min-width:29.5px;flex:0 0 29.5px;display:flex;align-items:center;justify-content:center}' +
    '#bzFxPn .bz2t .ic svg,#bzFxPn .bz2t .ic img{width:100%;height:100%;display:block}' +
    '#bzFxPn .bz2t .nm{font-size:10.5px;line-height:1;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '#bzFxPn .bz2t .st{font-size:6.2px;letter-spacing:.12em;text-transform:uppercase;color:#9db0d6;margin-left:auto;font-style:normal}' +
    '#bzFxPn .bz2c{display:flex;gap:7px;align-items:flex-start;font-size:9.3px;line-height:1.32;color:#fff;cursor:pointer}' +
    '#bzFxPn #bz2chk{-webkit-appearance:none;appearance:none;box-sizing:border-box;width:18px;height:18px;min-width:18px;' +
      'margin:0;border:1px solid #2f3d5e;border-radius:5px;background:#0c1120;display:inline-block;position:relative;cursor:pointer}' +
    '#bzFxPn #bz2chk:checked{border-color:#5fd0c4;background:#5fd0c4}' +
    '#bzFxPn #bz2chk:checked:after{content:"";position:absolute;left:5px;top:1.5px;width:5px;height:9px;' +
      'border:solid #04120f;border-width:0 2px 2px 0;transform:rotate(45deg)}' +
    /* The boss tiles are a shade smaller than the File draws them, as he asked: the box and the
       figure inside it, both tiles alike. The freed height goes to the band, not to the form. */
    '#bzFxPn #p5f>button canvas,#bzFxPn #p5f>button img{height:103px!important;min-height:0!important;max-height:103px!important;' +
      'width:74px!important;max-width:74px!important;object-fit:contain!important;display:block!important;margin:0!important}' +
    '#bzFxPn #bzFxFoot{position:absolute;left:18px;right:18px;bottom:165px;display:flex;flex-direction:column;align-items:center;gap:8px;z-index:4}' +
    '#bzFxPn[data-step="2"] #bzFxFoot{bottom:114px!important}' +
    '#bzFxPn[data-step="2"] #bzFxBody{bottom:194px!important}' +
    '#bzFxPn #bzFxFoot .row{display:flex;gap:10px;align-items:center;justify-content:center;width:100%}' +
    '#bzFxPn #fxBack>button{width:36px!important;height:36px!important;border-radius:11px!important;background:#151d30!important;' +
      'border:1px solid #2a3550!important;color:#8fa0c8!important;font-size:0!important;line-height:1!important;display:flex!important;' +
      'align-items:center!important;justify-content:center!important;padding:0!important}' +
    '#bzFxPn #fxBack>button:before{content:"\\2039";font-size:17px;line-height:1;color:#8fa0c8}' +
    '#bzFxPn #fxBack>button>*{display:none!important}' +
    '#bzFxPn #fxNext>button{width:264px!important;max-width:264px!important;height:36px!important;border-radius:12px!important;' +
      'background:#5fd0c4!important;border:1px solid #86f2e4!important;color:#04120f!important;font-size:13px!important;font-weight:700!important;' +
      'box-shadow:0 6px 18px rgba(95,208,196,.30),inset 0 1px 0 rgba(255,255,255,.30)!important;margin:0!important;padding:0!important}' +
    '#bzFxPn #fxNext>button[disabled]{background:#0f1626!important;border-color:#222d45!important;color:#5a6788!important;' +
      'box-shadow:none!important;font-weight:600!important;opacity:1!important;cursor:not-allowed}' +
    '#bzFxPn #fxSkip>button{background:none!important;border:0!important;color:#7f8db0!important;font-size:11px!important;' +
      'text-decoration:underline!important;padding:4px 0!important;height:auto!important;width:auto!important;max-width:none!important}' +
    '#bzFxPn .band{position:absolute;left:0;right:0;bottom:0;height:var(--bzBand,130px);pointer-events:none;overflow:visible}' +
    '#bzFxPn .band:after{content:"";position:absolute;left:0;right:0;top:0;bottom:0;background:linear-gradient(to top,#0b0f1a 10%,rgba(11,15,26,.04) 100%)}' +
    '#bzFxPn .band .bzFxRob{width:var(--bzFig,122.5px);height:var(--bzFigH,115px)}' +
    /* step 2 is drawn a shade tighter than the rest, as the File draws it */
    '#bzFxPn[data-step="2"] h1{font-size:15px}' +
    '#bzFxPn #xAsI button,#bzFxPn #xAsM button{height:var(--bzTile,44px)!important;min-height:var(--bzTile,44px)!important;max-height:var(--bzTile,44px)!important}' +
    '#bzFxPn #xAsI,#bzFxPn #xAsM{display:grid!important;grid-template-columns:1fr 1fr!important;gap:6px!important}' +
    '#bzFxPn #bz5key{height:39px!important;min-height:39px!important}' +
    '#bzFxPn #xAs_instinct{display:flex!important;flex-direction:row!important;align-items:center!important;gap:8px!important}' +
    '#bzFxPn #xAs_instinct>*{order:0!important}' +
    '#bzFxPn #xAs_instinct .xl{order:-1!important}' +
    '#bzFxPn #xAs_instinct i{order:9!important;margin-left:2px!important}' +
    '#bzFxPn #xAsM button{display:flex!important;flex-direction:row!important;align-items:center!important;gap:8px!important}' +
    '#bzFxPn #xAsM button>*{order:0!important}' +
    '#bzFxPn #xAsM button>span:first-child{order:-1!important}' +
    '#bzFxPn #xAsM button>i{order:9!important;margin-left:2px!important}' +
    '#bzFxPn #xAsI button,#bzFxPn #xAsM button{opacity:1!important}' +
    '#bzFxPn #xAsI button>span:first-child,#bzFxPn #xAsM button>span:first-child{width:var(--bzIcon,29.5px)!important;height:var(--bzIcon,29.5px)!important;' +
      'min-width:var(--bzIcon,29.5px)!important;max-width:var(--bzIcon,29.5px)!important;flex:0 0 var(--bzIcon,29.5px)!important}' +
    '#bzFxPn #xAsI button,#bzFxPn #xAsM button{border-color:#2f3d5e!important;background:#0c1120!important;' +
      'display:flex!important;align-items:center!important;gap:9px!important;padding:0 12px!important;' +
      'box-sizing:border-box!important;width:100%!important;max-width:none!important;overflow:hidden!important}' +
    '#bzFxPn #xAsI button>span:nth-child(2),#bzFxPn #xAsM button>span:nth-child(2){flex:0 0 auto!important;min-width:0!important;' +
      'text-align:left!important;margin-right:0!important}' +
    '#bzFxPn #xAsI button.on,#bzFxPn #xAsM button.on,#bzFxPn #xAsI button[aria-pressed="true"],#bzFxPn #xAsM button[aria-pressed="true"]' +
      '{border-color:#5fd0c4!important;background:#0c1120!important;box-shadow:none!important;filter:none!important;outline:none!important}' +
    '#bzFxPn #xAsI button img,#bzFxPn #xAsM button img,#bzFxPn #xAsI button svg,#bzFxPn #xAsM button svg' +
      '{opacity:1!important}' +
    '#bzFxPn #bz5khint{display:none!important}' +
    '#bzFxPn #bzNameErr{display:none!important}' +
    '#bzFxPn button[data-bz-pick="on"]{border-color:#5fd0c4!important;box-shadow:inset 0 0 0 1px #5fd0c4!important;' +
      'background:rgba(95,208,196,.08)!important}' +
    '#bzFxPn #fxNext>button *{color:inherit!important;-webkit-text-fill-color:inherit!important;background:none!important;box-shadow:none!important;' +
      'font-size:inherit!important;font-weight:inherit!important}' +
    '#bzFxPn #fxBack>button *{color:inherit!important;background:none!important}';

  /* A press the layer forwards is a real pointer sequence on the app's own control, because the
     app listens for the pointer, not for a click. */
  /* 2102: a press this layer forwards must not come back through the layer's own listeners.
     The forwarding dispatches a full pointer sequence on the app's control, which the tile
     listeners below and the document pointerup listener catch again, each round re-rendering
     the sheet - about 990 rounds in one task on a mouse click. One flag, set for the duration
     of the forward and cleared in the finally, stops the re-entry. What the press does is
     unchanged. */
  var FX_FWD = 0;
  function fxPress(t) {
    if (!t) return false;
    if (FX_FWD) return false;
    FX_FWD++;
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
    finally { FX_FWD = 0; }
  }
  function fxShown(n) {
    if (!n) return false;
    try {
      var cs = getComputedStyle(n), r = n.getBoundingClientRect();
      return cs.display !== 'none' && cs.visibility !== 'hidden' && r.width > 1 && r.height > 1;
    } catch (e) { return false; }
  }

  /* The Instinct tile's mark: the app sometimes draws nothing there, so the File's own mark is
     used when the app's is missing. Nothing else in the tile is touched. */
  var FX_INSTINCT_MARK = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADQAAAA0CAIAAABKGoy8AAAFVklEQVR42u1ZX1CUVRQ/997FBXSxZfmzLAJrLMRowwOykUiBiNg2xfqilFlJM47gUzQjTA/VZE7POak9WaAJC/qWsNBkLimpYII4ARGBpbLs8uEGjcDu9+f2cPMbRmvM724sD52nb/a7s/d3zzn3/H7nfIhSCsvVMCxjW9bgdOH6IzU9EELLyHOUUlmW0X0DAFmWwwIOhetCBIPBmZkZQojJZAIARVEwxmE4t2ZTFEWWZUEQamvfzn16faIp3pKSXLSp0O12M3dSPuMFRyndXFLMzmlOSoyNXsGeDx/+hB+fdnBs45YW14qoqLXW9MaGBkEQ+vv6Pjt21JqRHhOtn/T51AMsNTi269ayUoKxx+NZ/Kq+rg4AWlwuSqkoipq30J6ziqIAQGrqmuhofVHRc4tfXblyGSE0NzcXsQshSRKl9OvOTgB44/XdIyMjvwcCo6M/76+pJhitjIkeGLjOmXZhuBCtrS1pqRYAWG1Yhe8X4Pq6A/wXgrfOUUoRQvPz867m5r7+a8NDw4ToKisr91RVKYqiluWIFWFZlgkhANDdfdFoNK5btx7CyImcxpLvg/ffA4CMtDXT09OiKPJXYN6cU7Oqy+MxrjbErYrFCDU3nVIUhSGOPEN4vd70Nakm42qLOQkAyraUhoW7uOocSwlFUd6tr5vwevV6PaW0tcV167dfOzs6MMZh0CYcAZUopV1dHgBwVrz0Tm0tAPh8vs6Oji2lm0VR5I8s5jgVAMD09N3kpMSPDn0cb4o3rFyJECrfts3hcDQ1nSKE8DqP55LOz8/XVO/znP+WUnrs6JEn12aw3xcWFhzbyvv7+zmTD/PUtjNnTmdmZhaXbKaU5uTkWDOsAIAx1uv1Bw8dOnmikfHvksp0SikhpO/atfa2tj1VbzEmMJkS/H5/IBBACEmSlJ9vt9lsDQ1fYIw1KwCsja+CC8GdO3dMer1MlAPAE0ZjMLjg8/mY8yRJqq7Zf/nSpba2s3/MzrLg/ufgWI63traM/jKW/4ydVRMASElJMRgMN8fHVdfKslxWttXv898NBCYmJhB6bKp8bHCsbcm35ycmJuTlbWC8TikFBAvBkNvdrq4khGwtL7dYUmRZMpvNWrpGzcRwc3x8ampK1bpHj3wKANaMdEEQONW5alqaahagDKtV9ZAsy81NTTpCJDEUCoUebra1CSeNHT9CiF1S9VkURaDyyxXOuLi4B1ZGoOPHGKs5Pj4+hgne9dpuh+PF+roDwWDwL1kRWT3HasSF77rMyQnu9nZJkpITEz4/fpyz7wqDKlGt3e1OTjLn5eURQnZUVvb09oRnosOv5yYnJ3OeyjrR2Mh+/L67256/gd9tYfOczZb1gsPB4G4sLMzNzf3h6lW1t43MCIyl/NDgYEFBgclkUmvbK6/uGhn5iS2JGDiG5uLFC1arlTEHIQQhVFBQkJWdDQAI4YiB0+l0CCGdTle6pUxlNlmWDQbD8PDw0OCgBj4NG7hQKDQtCGlp6RaLhakVNdxRuqienh7OtNMuNgGg7exXxcXPj42NLQbBuny73e5yNUuSxDPf5PJcb2/vj4NDt2/feoA5KKVZ2dmSLN24McDILQLgbt+5gxCWJOnhi4IQclZs95w/v3jQvqTgYmNiCEFOp/NhWQAADofj3DfnGFBt+DSCY/vNzs4Ubny2wrmdSd8HIptpswnC1JcnT2CMtUVWOzhWSvbu3ceq3d/OPYtLSt7cUzUwcJ0QogUfD6v6/f579+790wJFUQRBKNq06eDBD9Vh1JIOD/+Nzc3NxcbGLvXw8JESfHFljuTnpUe2usv0k6Zm5/3/MVir/Qlf4kVCBCNWPAAAAABJRU5ErkJggg==';
  function fxInstinctMark() {
    var tile = document.getElementById('xAsI');
    if (!tile) return;
    var mark = tile.querySelector('#xAs_instinct') || tile.querySelector('.mk');
    if (!mark) return;
    var img = mark.querySelector('img');
    if (img && img.getAttribute('src') && img.complete && img.naturalWidth > 0) return;
    if (img) { if (img.getAttribute('src') !== FX_INSTINCT_MARK) img.setAttribute('src', FX_INSTINCT_MARK); }
    else {
      mark.innerHTML = '<img alt="" src="' + FX_INSTINCT_MARK + '" style="width:100%;height:100%;display:block;object-fit:contain">';
    }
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

  /* The File's own stylesheet, every .dC rule scoped to this page: the File's values are the
     correct ones wherever they disagree with anything of mine. */
  var FX_PORT_CSS = '#bzFxPn .need{font-size:10px}#bzFxPn .tools{display:grid;grid-template-columns:1fr 1fr;gap:6px;justify-items:center}#bzFxPn .tb{display:flex;align-items:center;width:100%;max-width:186px;height:46px;padding:0 12px;border-radius:12px;background:#0c1120;border:1px solid #223050;text-align:left;color:#cfd8ea}#bzFxPn .tb .mk{width:30px;height:30px;flex:none;display:flex;align-items:center;justify-content:center;margin-right:9px}#bzFxPn .tb .mk svg,#bzFxPn .tb .mk img{width:30px;height:30px;display:block;border-radius:6px}#bzFxPn .tb .tx{display:flex;align-items:baseline;gap:9px;min-width:0}#bzFxPn .tb .nm{font-size:10.5px;line-height:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#bzFxPn .tb .st{font-size:6.2px;letter-spacing:.12em;text-transform:uppercase;color:#6f7c9e}#bzFxPn .tb.on{border-color:#5fd0c4}#bzFxPn .tb:active{background:#161f33;filter:brightness(.86);transform:scale(.985)}#bzFxPn .btn:active,#bzFxPn .back2:active,#bzFxPn .skip:active{filter:brightness(.86);transform:scale(.985);transition:none}#bzFxPn .tb.on .nm,#bzFxPn .tb.on .st{color:#5fd0c4}#bzFxPn .tb.soon .nm{color:#93a1c2}#bzFxPn .tb.is-pressed{background:#111a2e}@media (max-height:699px){#bzFxPn .tb{height:38px}#bzFxPn .tb .mk{width:26px;height:26px}#bzFxPn .tb .mk svg,#bzFxPn .tb .mk img{width:26px;height:26px}@media (max-height:639px){#bzFxPn .tb{height:34px}#bzFxPn .tb .mk{width:24px;height:24px}#bzFxPn .tb .mk svg,#bzFxPn .tb .mk img{width:24px;height:24px}@media (max-height:589px){#bzFxPn .tb{height:31px}#bzFxPn .tb .mk{width:22px;height:22px}#bzFxPn .tb .mk svg,#bzFxPn .tb .mk img{width:22px;height:22px}#bzFxPn .soonnote{margin-top:8px;background:#0c1120;border:1px solid #223050;border-radius:10px;padding:7px 10px}#bzFxPn .soonnote b{display:block;font-size:10px;font-weight:700;color:#e8ecf4;line-height:1.3}#bzFxPn .soonnote span{display:block;font-size:9.3px;color:#8fa0c8;line-height:1.35;margin-top:2px}#bzFxPn .soonnote[hidden]{display:none}#bzFxPn .shelf{display:flex;flex-wrap:wrap;gap:6px}#bzFxPn .shelf .ch{display:inline-flex;align-items:center;gap:5px;height:26px;padding:0 9px 0 8px;border-radius:13px;background:#0c1120;border:1px solid #223050;color:#cfd8ea;font-size:10px;line-height:1}#bzFxPn .shelf .ch .mk{width:13px;height:13px;display:flex;align-items:center;justify-content:center}#bzFxPn .shelf .ch .mk svg,#bzFxPn .shelf .ch .mk img{width:13px;height:13px;display:block}#bzFxPn .shelf .ch .st{font-size:6px;letter-spacing:.1em;text-transform:uppercase;color:#6f7c9e}#bzFxPn .shelf .ch.soon{opacity:.62}#bzFxPn .shelf .ch.on{border-color:#5fd0c4;background:rgba(95,208,196,.12);color:#eafffb}#bzFxPn .shelf .ch.on .st{color:#5fd0c4}#bzFxPn .shelfleg{font-size:9.5px;color:#6f7c9e;margin-top:7px}#bzFxPn .gbtn{display:flex;align-items:center;justify-content:center;width:100%;height:46px;border-radius:12px;background:#fff;color:#111;font-size:15px;font-weight:700}#bzFxPn .note{font-size:11px;line-height:1.5;color:#8fa0c8}#bzFxPn .links{display:flex;gap:9px;align-items:center;font-size:11px;color:#7f8db0}#bzFxPn .links a{color:#7f8db0;text-decoration:none}#bzFxPn .skip{font-size:11.5px;color:#7f8db0}#bzFxPn .ghost{font-size:12.5px;font-weight:600;height:38px;border-radius:12px}#bzFxPn.s1 .body{bottom:150px}#bzFxPn .so{position:absolute;right:18px;top:83px;font-size:8.5px;letter-spacing:.15em;text-transform:uppercase;color:#7f8db0;font-weight:700;z-index:5;background:none;border:0;padding:0;display:inline-flex;align-items:center;gap:4px}#bzFxPn .so[data-lang]{text-transform:none;letter-spacing:.04em;font-weight:600;color:#8fa0c8;font-size:9px}#bzFxPn .so .tri{width:0;height:0;border-left:3px solid transparent;border-right:3px solid transparent;border-top:4px solid #5fd0c4;display:inline-block}#bzFxPn .back2{position:static;left:auto;bottom:auto;flex:none;width:36px;height:36px;border-radius:11px;background:#151d30;border:1px solid #2a3550;color:#8fa0c8;font-size:17px;line-height:1;display:flex;align-items:center;justify-content:center;z-index:5}#bzFxPn .msgwrap{border:1px solid #223050;border-radius:10px;background:#0c1120;overflow:hidden}#bzFxPn .msghd{display:flex;align-items:center;justify-content:space-between;padding:4px 5px 4px 9px;border-bottom:1px solid #1a2338}#bzFxPn .msghd .lbl{font-size:8px;letter-spacing:.14em}#bzFxPn .copybtn{height:22px;padding:0 9px;border-radius:7px;background:#5fd0c4;color:#04120f;font-size:10px;font-weight:700;letter-spacing:.01em}#bzFxPn .copybtn.done{background:rgba(95,208,196,.16);color:#a6f7ea;box-shadow:inset 0 0 0 1px rgba(95,208,196,.5)}#bzFxPn .msgscroll{height:87px;overflow-y:auto;padding:7px 9px;font-size:10px;line-height:14px;color:#cfe6e0;white-space:pre-wrap;scrollbar-width:thin}#bzFxPn .msg{line-height:16px;scrollbar-width:thin}#bzFxPn .msg::-webkit-scrollbar{width:3px}#bzFxPn .msg::-webkit-scrollbar-thumb{background:#2a3550;border-radius:2px}#bzFxPn .ghost.solid{background:#5fd0c4;color:#04120f;border:1px solid #5fd0c4;font-weight:700;font-size:13px}#bzFxPn .ghost.solid.done{background:rgba(95,208,196,.16);color:#a6f7ea;box-shadow:inset 0 0 0 1px rgba(95,208,196,.5)}#bzFxPn .msgscroll::-webkit-scrollbar{width:3px}#bzFxPn .msgscroll::-webkit-scrollbar-thumb{background:#2a3550;border-radius:2px}#bzFxPn .tick{display:flex;gap:7px;align-items:flex-start;font-size:9.3px;line-height:1.32;color:#fff;cursor:pointer}#bzFxPn .sendnote{font-size:9.5px;line-height:1.32;color:#cfd8ea;margin:0 0 2px}#bzFxPn .tick input{-webkit-appearance:none;appearance:none;width:15px;height:15px;flex:none;margin:1px 0 0;border-radius:4px;background:#0c1120;border:1px solid #223050;position:relative}#bzFxPn .tick input:checked{background:#5fd0c4;border-color:#5fd0c4}#bzFxPn .tick input:checked:after{content:"";position:absolute;left:4px;top:1px;width:5px;height:9px;border:solid #06231f;border-width:0 2px 2px 0;transform:rotate(42deg)}#bzFxPn.s2 .tb .nm{font-size:10px}#bzFxPn.s2 .shelf .ch{height:30px;font-size:9.5px}#bzFxPn.s2 .sub{margin-bottom:6px}#bzFxPn.s2 .lbl{margin-bottom:3px!important}#bzFxPn.s2 .msgwrap{margin-top:0}#bzFxPn .tile{height:42px;padding:3px 2px;gap:2px;border-radius:11px}#bzFxPn .tile .mk{width:18px;height:18px}#bzFxPn .tile .mk svg,#bzFxPn .tile .mk img{width:18px;height:18px}#bzFxPn .tile .nm{font-size:7px}#bzFxPn .tile .chip{font-size:5.4px;top:2px;right:3px}#bzFxPn .consent{font-size:10.5px;line-height:1.3;padding:7px 9px}#bzFxPn .consent label{font-size:10.5px;line-height:1.3;margin-top:6px}#bzFxPn .consent input{width:16px;height:16px}#bzFxPn .msg{font-size:10.5px;line-height:16px;padding:11px 12px 0}#bzFxPn .field{height:38px;font-size:13.5px}#bzFxPn .fig{height:84px;gap:5px}#bzFxPn .fig img{height:58px;width:auto;border-radius:6px}#bzFxPn.s2 .tile{height:38px}#bzFxPn.s2 h1{font-size:15px}#bzFxPn.s2 .sub{margin-bottom:7px}#bzFxPn.s2 .lbl{margin-bottom:4px!important}#bzFxPn.s2 .consent{padding:5px 8px;font-size:10px;line-height:1.26}#bzFxPn.s2 .consent label{font-size:10px;line-height:1.26;margin-top:4px}#bzFxPn.s2 .sub{margin-bottom:9px}#bzFxPn .langmenu{position:absolute;right:18px;top:99px;z-index:9;width:200px;max-height:400px;overflow:auto;background:#0c1120;border:1px solid #223050;border-radius:12px;padding:6px;box-shadow:0 14px 30px rgba(0,0,0,.55)}#bzFxPn .langmenu[hidden]{display:none}#bzFxPn .langrow{display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%;background:none;border:0;padding:9px 10px;border-radius:8px;color:#cfd8ea;font-size:11.5px;text-align:left;cursor:pointer}#bzFxPn .langrow em{font-style:normal;font-size:8.5px;letter-spacing:.12em;text-transform:uppercase;color:#6f7c9e}#bzFxPn .langrow.on{background:rgba(95,208,196,.12)}#bzFxPn .langrow.on span{color:#5fd0c4}#bzFxPn.rtl .so{right:auto;left:18px}#bzFxPn.rtl .langmenu{right:auto;left:18px}#bzFxPn.rtl .body,#bzFxPn.rtl .lbl,#bzFxPn.rtl .note,#bzFxPn.rtl .links{text-align:right}#bzFxPn.rtl .tb .mk{margin-right:0;margin-left:9px}#bzFxPn.rtl .msg{direction:rtl;text-align:right}#bzFxPn.rtl .num b{letter-spacing:0}#bzFxPn.rtl .lbl,#bzFxPn.rtl .so,#bzFxPn.rtl .st,#bzFxPn.rtl .langrow em,#bzFxPn.rtl .num span{letter-spacing:normal;text-transform:none}#bzFxPn.rtl,#bzFxPn.rtl h1,#bzFxPn.rtl .sub,#bzFxPn.rtl .tb,#bzFxPn.rtl .tick,#bzFxPn.rtl .btn,#bzFxPn.rtl .lbl,#bzFxPn.rtl .skip,#bzFxPn.rtl .field,#bzFxPn.rtl .msg,#bzFxPn.rtl .langrow,#bzFxPn.rtl .so{font-family:Cairo,system-ui,sans-serif}';
  function fxPortCss() {
    try {
      if (document.getElementById('bzFxPort')) return;
      var el = document.createElement('style');
      el.id = 'bzFxPort';
      el.textContent = FX_PORT_CSS;
      document.head.appendChild(el);
    } catch (e) {}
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
    box.className = (FX_L === 'ar') ? 'rtl' : 'ltr';
    var two = '0' + st;
    var bars = '';
    for (var i = 1; i <= 5; i++) bars += '<i style="flex:1;height:3px;border-radius:2px;background:' + (i <= st ? '#5fd0c4' : '#1d2740') + '"></i>';
    var wm = '';
    try { wm = String((window.BZ && window.BZ.WORD) || ''); } catch (eW) {}
    var rob = fxRobotSrc();
    box.innerHTML =
      '<style>' + PN_CSS + ROB_CSS + '</style>' +
      '<div id="bzFxTop" style="position:absolute;left:18px;right:18px;top:15px;display:flex;align-items:flex-end;justify-content:space-between">' +
        '<div style="display:flex;align-items:baseline;gap:7px">' +
          '<span style="font-size:8.5px;letter-spacing:.18em;color:#7f8db0;font-weight:700">STEP</span>' +
          '<b id="bzFxNum" class="bzNum" data-d0="' + two[0] + '" data-d1="' + two[1] + '" style="font-size:44px;line-height:.8;font-weight:800;letter-spacing:-.03em;color:#e8ecf4;direction:ltr;unicode-bidi:isolate"></b>' +
        '</div>' +
        (wm ? '<span style="display:inline-block;height:15px;width:73px;opacity:.92;margin-bottom:5px">' +
          wm.replace('<svg ', '<svg style="height:15px;width:100%;display:block" ') + '</span>' : '') +
      '</div>' +
      '<div id="bzFxSignOut" style="position:absolute;right:18px;top:83px;font-size:8.5px;letter-spacing:.14em;font-weight:700;color:#7f8db0;cursor:pointer">SIGN OUT</div>' +
      '<div id="bzFxBars" style="position:absolute;left:18px;right:18px;top:64px;display:flex;gap:5px">' + bars + '</div>' +
      '<div id="bzFxBody" style="position:absolute!important;left:18px!important;right:18px!important;width:auto!important;top:88px!important;bottom:' +
        (st === 2 ? '194px' : '237px') + '!important;overflow-y:auto;overflow-x:hidden">' +
        '<div id="bzFxInner" style="width:100%"><h1>' + fxT(pg.title) + '</h1><p class="sub">' + fxT(pg.sub) + '</p>' + pg.body +
      '</div></div>' +
      '<div id="bzFxFoot"><div id="fxSkip"></div><div class="row"><div id="fxBack"></div><div id="fxNext"></div></div></div>' +
      '<div class="band">' +
        (rob ? (wm ? '<span style="position:absolute;left:-24px;bottom:6px;width:240px;height:49.3px;opacity:.06;display:block">' +
          wm.replace('<svg ', '<svg style="width:100%;height:100%;display:block" ') + '</span>' : '') + fxRob(1, '', rob) : '') +
      '</div>';
    document.body.appendChild(box);
    fxPortCss();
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
        if (!b && /^(sign out|تسجيل الخروج)$/i.test((n.textContent || '').trim())) b = n;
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
    'border-radius:4px!important;background:#0c1120!important;background-image:none!important;border:1px solid #223050!important;' +
    'position:relative!important;-webkit-appearance:none!important;appearance:none!important;box-shadow:none!important;outline:none!important;' +
    'background-repeat:no-repeat!important;background-position:center center!important;background-size:11px 11px!important';
  /* The app's sheet forces appearance:checkbox on this input and pins its own inline colours, so the
     native tick can never show and a pseudo-element on an input does not render. The mark is drawn as
     the input's own background image instead, set on every pass from the input's real checked state. */
  var FX_TICK_URI = 'data:image/svg+xml;charset=utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 12 12"><path d="M2 6.4 4.7 9 10 3.4" fill="none" stroke="#06231f" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>');
  var P1_CHK_ON = 'background:#5fd0c4!important;border-color:#5fd0c4!important;background-image:url("' + FX_TICK_URI + '")!important';
  function fxTickPin(chk) {
    if (!chk) return;
    fxPin(chk, chk.checked ? P1_CHK + ';' + P1_CHK_ON : P1_CHK);
  }
  var P1_NEXT = 'box-sizing:border-box!important;display:flex!important;align-items:center!important;justify-content:center!important;' +
    'width:264px!important;max-width:264px!important;height:36px!important;border-radius:12px!important;background:#5fd0c4!important;' +
    'border:1px solid #86f2e4!important;color:#04120f!important;font-size:13px!important;font-weight:700!important;margin:0!important;' +
    'padding:0!important;box-shadow:0 6px 18px rgba(95,208,196,.30),inset 0 1px 0 rgba(255,255,255,.30)!important;' +
    '-webkit-text-fill-color:#04120f!important';
  var P1_NEXTD = 'box-sizing:border-box!important;display:flex!important;align-items:center!important;justify-content:center!important;' +
    'width:264px!important;max-width:264px!important;height:36px!important;border-radius:12px!important;background:#0f1626!important;' +
    'border:1px solid #222d45!important;color:#5a6788!important;font-size:13px!important;font-weight:600!important;margin:0!important;' +
    'padding:0!important;box-shadow:none!important;opacity:1!important;-webkit-text-fill-color:#5a6788!important';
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
    'border:1px solid #5fd0c4!important;color:#04120f!important;-webkit-text-fill-color:#04120f!important;font-size:13px!important;' +
    'font-weight:700!important;margin:0!important;padding:0!important;box-shadow:none!important';
  var P1_GHOST = 'box-sizing:border-box!important;display:block!important;width:100%!important;max-width:100%!important;height:auto!important;' +
    'min-height:0!important;border-radius:0!important;background:none!important;border:0!important;color:#e8ecf4!important;' +
    'font-size:12.5px!important;font-weight:600!important;margin:0!important;padding:6px 0!important;box-shadow:none!important;' +
    'text-align:center!important';
  var P1_TEAL36 = 'box-sizing:border-box!important;display:flex!important;align-items:center!important;justify-content:center!important;' +
    'width:100%!important;max-width:100%!important;height:36px!important;border-radius:12px!important;background:#5fd0c4!important;' +
    'border:1px solid #5fd0c4!important;color:#04120f!important;-webkit-text-fill-color:#04120f!important;font-size:13px!important;' +
    'font-weight:600!important;margin:0!important;padding:0!important;box-shadow:none!important';
  var P1_HINT = 'font-size:9.5px!important;line-height:1.35!important;color:#6f7c9e!important;text-transform:none!important;' +
    'letter-spacing:0!important;margin:0!important;font-weight:400!important;text-align:left!important';
  var P1_FIG = 'box-sizing:border-box!important;display:flex!important;align-items:center!important;justify-content:center!important;' +
    'width:100%!important;max-width:100%!important;height:72px!important;border-radius:12px!important;background:#0c1120!important;' +
    'border:1px solid #223050!important;margin:0!important;padding:0!important;overflow:hidden!important';

  /* A step's Next stays shut until the File's own condition is met: on step 2 a tool chosen and
     the consent tick set, on step 3 the message copied. */
  function fxPnGate(st) {
    try {
      if (st === 2) {
        /* A tool the app still calls soon is not a choice: while its red message is up the foot is
           shut, so a soon tile cannot carry the member forward. */
        if (typeof FX_SOON !== 'undefined' && FX_SOON) return true;
        var picked2 = !!fx2Picked();
        var cons = !!apiCall('consentOn');
        if (!cons) { var chk0 = document.getElementById('gChk'); cons = !!(chk0 && chk0.checked); }
        return !(picked2 && cons);
      }
      if (st === 3) {
        /* The File's own condition: the message is copied before Next opens. Once it has been
           copied it stays copied for this member, so Back to step 3 and forward again does not
           ask for a second press. */
        var c3 = fx3Copied();
        if (c3) FX3copied = 1;
        return !(FX3copied || c3);
      }
      if (st === 4) {
        /* 2161: the key is optional - the page says so, and the app's own Next already passes
           without one (bz-five v1422). The foot waits for nothing on this step. */
        return false;
      }
      if (st === 5) {
        /* Read from the layer's own two fields: the app's fields are only written so the app's own
           claim reads what was typed, and they are not the truth the foot is judged on. */
        var bx5 = document.getElementById('bzFxPn');
        var fu5 = bx5 ? bx5.querySelector('#bzFxU') : null, fn5 = bx5 ? bx5.querySelector('#bzFxN') : null;
        if (!fu5 || !fn5) return true;
        var uv5 = String(fu5.value || '');
        if (!/^[A-Za-z]{3,20}$/.test(uv5)) return true;
        /* A name may only pass as free when the check itself said so. */
        if (!(FX_AV.state === 'free' && FX_AV.name === uv5)) return true;
        if (!String(fn5.value || '').trim()) return true;
        /* The app's own claim refuses an empty figure, so the foot does too. */
        if (!fxBossPick()) return true;
      }
    } catch (e) {}
    return false;
  }

  var P1_STAT = 'font-size:6.2px!important;font-weight:400!important;text-transform:uppercase!important;' +
    'letter-spacing:.12em!important;color:#6f7c9e!important;font-style:normal!important;line-height:1!important';
  var P1_NEED = 'font-size:10px!important;font-weight:400!important;line-height:1.35!important;color:#ffb86b!important;' +
    'letter-spacing:0!important;text-transform:none!important;margin:0!important;text-align:left!important';


  /* Every page fits the phone it is on. Nothing here is one device's number: the vertical rhythm
     is a share of the height the page really has, and the content is then measured and the tiles
     shrunk until the last row of step 2 - the consent - is on screen together with the foot. */
  var FXL = { h: 0, w: 0, tile: 0, last: 0 };
  function fxClamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function fxLayout(box, st) {
    if (!box) return;
    var H = box.clientHeight || window.innerHeight || 736;
    var W = box.clientWidth || window.innerWidth || 414;
    var k = fxClamp(H / 736, 0.52, 1.2);
    /* The languages control has its own place above the title, so the body starts under it. */
    var top = Math.max(80, Math.round(100 * k));
    var footB = Math.round(124 * fxClamp(H / 736, 0.46, 1.06));
    var num = Math.round(44 * fxClamp(k, 0.62, 1));
    var headTop = Math.round(15 * fxClamp(k, 0.55, 1));
    var barsTop = Math.round(64 * fxClamp(k, 0.58, 1));
    var soTop = Math.round(83 * fxClamp(k, 0.58, 1));
    /* One figure for every page, one size: the largest whole figure that fits the smallest screen
       we support (375x553), where the band under the foot is 86px. It stands 2px above the bottom
       edge with a 10px gap above it, so it is never cut and never touches the foot. */
    var figH = Math.round(Math.max(40, footB - 6));
    var figW = Math.round(figH * (122.5 / 115));
    var t = box.querySelector('#bzFxTop'), nm = box.querySelector('#bzFxNum'),
        br = box.querySelector('#bzFxBars'), so = box.querySelector('#bzFxSignOut');
    if (t) t.style.setProperty('top', headTop + 'px', 'important');
    if (nm) nm.style.setProperty('font-size', num + 'px', 'important');
    if (br) br.style.setProperty('top', barsTop + 'px', 'important');
    if (so) so.style.setProperty('top', soTop + 'px', 'important');
    var bd = box.querySelector('#bzFxBody'), ft = box.querySelector('#bzFxFoot');
    fxPin(ft, 'position:absolute!important;left:18px!important;right:18px!important;' +
      'width:calc(100% - 36px)!important;max-width:calc(100% - 36px)!important;' +
      'bottom:' + footB + 'px!important;display:flex!important;flex-direction:column!important;' +
      'align-items:center!important;gap:8px!important;z-index:4');
    var footH = ft ? Math.round(ft.getBoundingClientRect().height) : 40;
    var bodyBottom = footB + footH + 6;
    fxPin(bd, 'position:absolute!important;left:18px!important;right:18px!important;' +
      'width:calc(100% - 36px)!important;max-width:calc(100% - 36px)!important;' +
      'top:' + top + 'px!important;bottom:' + bodyBottom + 'px!important;overflow-y:auto;overflow-x:hidden');
    /* The tiles take the height that makes the page fit, and never more. */
    var changed = (FXL.h !== H || FXL.w !== W || !FXL.tile);
    FXL.h = H; FXL.w = W;
    var hi = Math.round(fxClamp(H * 0.0625, 22, 46));
    var tile = hi;
    var inner = box.querySelector('#bzFxInner');
    /* Every measurement starts from the page as designed: a compression left over from another
       screen size must never make a page look like it fits when it does not. */
    if (inner && inner.style.zoom) inner.style.removeProperty('zoom');
    if (bd && (changed || bd.scrollHeight > bd.clientHeight + 1)) {
      for (var th = hi; th >= 22; th -= 2) {
        fxVars(box, th, figW, figH);
        tile = th;
        if (bd.scrollHeight <= bd.clientHeight + 1) break;
      }
    }
    FXL.tile = tile;
    fxVars(box, tile, figW, figH);
    fxBlinkSync(box);
    fxBuildTag(box);
    /* If even the shortest tiles do not fit - a very short screen - the whole block is compressed
       as one, so the last row is always on screen instead of being cut off. */
    if (bd && inner) {
      var z = 1;
      for (var pass = 0; pass < 3; pass++) {
        if (bd.scrollHeight <= bd.clientHeight + 1) break;
        var ratio = bd.clientHeight / Math.max(1, bd.scrollHeight);
        z = Math.max(0.62, Math.round(z * ratio * 100) / 100);
        inner.style.setProperty('zoom', String(z), 'important');
      }
      if (z >= 0.99) inner.style.removeProperty('zoom');
    }
  }

  /* The layer's own numbers live in the page's style attribute, so they are written through the
     same pin that owns it: nothing the app does can leave them half applied. */
  function fxVars(box, tile, figW, figH) {
    fxPin(box, 'position:fixed!important;left:0!important;top:0!important;right:0!important;bottom:0!important;' +
      'width:auto!important;height:auto!important;z-index:2147483001!important;background:#0b0f1a!important;overflow:hidden!important;' +
      '--bzTile:' + tile + 'px;--bzIcon:' + Math.max(13, tile - 15) + 'px;--bzFig:' + figW + 'px;' +
      '--bzFigH:' + Math.round(figW * (115 / 122.5)) + 'px;--bzFigB:2px;--bzBand:' + ((figH || 90) + 14) + 'px');
  }


  /* Live availability for the username. The check is a read of the app's own data source; until
     that read is wired it never says a name is free - it says it cannot check, and the foot stays
     shut, because a guessed "available" is worse than an honest "I cannot tell". */
  var NAME_CHECK = '';
  var FX_AV = { name: '', state: 'idle', seq: 0, at: 0, freeFor: '', takenFor: '' };
  var FX_PICK = '';
  /* A tap on Enter office: from that instant the loader is what the member sees, the panel never
     paints over it, and the username the member typed is not lost when the app clears its own
     field after taking the claim. */
  var FX_ENTER = 0;
  var FX_ENTER_U = '';
  /* The name the member gave the office: the office is only revealed once its profile is drawn. */
  var FX_ENTER_N = '';
  /* One press of Enter office runs once, even if the tap lands twice. */
  var FX_ENTERING = 0;
  var FX3copied = 0;
  /* The height the File draws its pages at (its own renders, and the app's sheet, are 736 tall).
     Up to that height the layer lays the page out exactly as drawn; above it the extra room is
     shared between the air over the form and the form's own gaps, so it does not collect as one
     empty band under the boss tiles. */
  var FX_REFH = 736;
  function fxAvailSet(state, text, host) {
    FX_AV.state = state;
    var box = (host && host.querySelector('#p5av')) || el('p5av');
    if (!box) return;
    var col = state === 'free' ? '#5fd0c4' : (state === 'taken' || state === 'error') ? '#ffb86b' : '#7f8db0';
    fxPin(box, 'margin:4px 0 0!important;padding:0!important;font:400 9.5px/1.35 Inter,system-ui,sans-serif!important;' +
      'color:' + col + '!important;text-align:start!important;unicode-bidi:plaintext!important;min-height:13px');
    /* 2132: this line is written after the page is painted, so it never went through the layer's
       translation pass: it stayed English on an Arabic page and its full stop was pulled to the
       start of the line. It keeps its English source and is written in the reader's language, with
       the direction taken from its own first strong letter. */
    try { box.setAttribute('data-bzsrc', text); } catch (e) {}
    var out = text;
    try { out = fxT(text); } catch (e) {}
    if ((box.textContent || '') !== out) box.textContent = out;
  }
  /* The layer's own username field is the truth on this page: the app's field is written only so
     the app's own claim reads what was typed. */
  function fxAvailName(host) {
    var bx = document.getElementById('bzFxPn');
    var fu = bx ? bx.querySelector('#bzFxU') : null;
    if (fu) return String(fu.value || '');
    var u = (host && host.querySelector('#xGi')) || el('xGi');
    return u ? String(u.value || '') : '';
  }
  /* The names the app's own claim refuses on top of the letters rule, copied from the app so the
     layer never calls one of them free. */
  var FX_RES = ['admin', 'boss', 'botzaar', 'root', 'support', 'instinct', 'system', 'official', 'moderator', 'null', 'undefined'];
  var FX_AV_ASK = { token: 0 };
  var FX_AV_BAD = 'We cannot check that username right now. Try again in a moment.';
  function fxAvailCheck(host) {
    var v = fxAvailName(host);
    var box = (host && host.querySelector('#p5av')) || el('p5av');
    if (!box) return;
    if (!v) { fxAvailSet('idle', '', host); FX_AV.name = ''; FX_AV_ASK.token++; return; }
    if (!/^[A-Za-z]{3,20}$/.test(v)) {
      var why = /[^A-Za-z]/.test(v) ? 'A username can only contain letters.' :
        (v.length < 3 ? 'A username needs at least 3 letters.' : 'A username can have 20 letters at most.');
      fxAvailSet('invalid', why, host);
      FX_AV.name = v;
      return;
    }
    /* Once the app has named this exact username free or taken, that answer stands while the name
       is unchanged: a verdict that flickers back to "checking" would shut the foot on a name that
       was already accepted. */
    if (FX_AV.freeFor === v) { fxAvailSet('free', 'That username is free.', host); return; }
    if (FX_AV.takenFor === v) { fxAvailSet('taken', 'That username is taken. Try another.', host); return; }
    if (FX_RES.indexOf(v.toLowerCase()) >= 0) {
      FX_AV.takenFor = v; FX_AV.freeFor = ''; FX_AV.name = v; FX_AV.state = 'taken';
      fxAvailSet('taken', 'That username is taken. Try another.', host);
      return;
    }
    if (v !== FX_AV.name) {
      FX_AV.name = v; FX_AV.state = 'checking'; FX_AV.at = Date.now();
      fxAvailSet('checking', 'Checking whether that username is free\u2026', host);
      fxAvailAsk(v, host);
      return;
    }
    /* The answer for this name is still on its way; a check that never answers is never a pass. */
    if (FX_AV.state === 'checking' && Date.now() - (FX_AV.at || 0) > 15000) {
      fxAvailSet('error', FX_AV_BAD, host);
    }
  }
  /* The app's own availability answer, asked of the same place the app asks, with no node read. */
  function fxAvailAsk(v, host) {
    var f = apiFn('nameVerdict');
    var tok = ++FX_AV_ASK.token;
    if (!f) { fxAvailFromApp(v, host); return; }
    var pr = null;
    try { pr = f.call(window.__bzApi, v); } catch (e) { pr = null; }
    if (!pr || typeof pr.then !== 'function') { fxAvailFromApp(v, host); return; }
    var done = false;
    var settle = function (state, text) {
      if (done) return;
      done = true;
      if (tok !== FX_AV_ASK.token || FX_AV.name !== v) return;
      FX_AV.state = state;
      if (state === 'free') { FX_AV.freeFor = v; FX_AV.takenFor = ''; }
      else if (state === 'taken') { FX_AV.takenFor = v; FX_AV.freeFor = ''; }
      fxAvailSet(state, text, host);
      try { fxPn(st2now()); } catch (e) {}
    };
    setTimeout(function () { settle('error', FX_AV_BAD); }, 12000);
    pr.then(function (verdict) {
      var s = String(verdict || '').toLowerCase();
      if (s === 'free') settle('free', 'That username is free.');
      else if (s === 'taken') settle('taken', 'That username is taken. Try another.');
      else if (s === 'invalid') settle('invalid', 'A username can only contain 3 to 20 letters.');
      else settle('error', FX_AV_BAD);
    }, function () { settle('error', FX_AV_BAD); });
  }
  /* An older build with no availability function: the app answers on the field's own blur and
     writes its verdict under it, so the field is left a few times and that line is read. */
  function fxAvailFromApp(v, host) {
    var u = (host && host.querySelector('#xGi')) || el('xGi');
    var verdict = (host && host.querySelector('#bzNameErr')) || el('bzNameErr');
    var t = verdict ? String(verdict.textContent || '').replace(/\s+/g, ' ').trim() : '';
    var mine = t.indexOf('@' + v) >= 0;
    if (mine && /is yours/i.test(t)) { FX_AV.freeFor = v; FX_AV.takenFor = ''; FX_AV.state = 'free'; fxAvailSet('free', 'That username is free.', host); return; }
    if (mine && /taken/i.test(t)) { FX_AV.takenFor = v; FX_AV.freeFor = ''; FX_AV.state = 'taken'; fxAvailSet('taken', 'That username is taken. Try another.', host); return; }
    var waited = Date.now() - (FX_AV.at || 0);
    if (u && waited > 600 && (FX_AV.nudges || 0) < 5 && Date.now() - (FX_AV.nudgedAt || 0) > 1100) {
      FX_AV.nudges = (FX_AV.nudges || 0) + 1;
      FX_AV.nudgedAt = Date.now();
      try { u.dispatchEvent(new Event('input', { bubbles: true })); } catch (eI) {}
      try { u.dispatchEvent(new Event('change', { bubbles: true })); } catch (eC) {}
      try { u.dispatchEvent(new FocusEvent('blur')); } catch (eB) { try { u.dispatchEvent(new Event('blur')); } catch (eB2) {} }
      try { u.dispatchEvent(new FocusEvent('focusout', { bubbles: true })); } catch (eF) {}
      try { if (window.__bzWarmClaim661) window.__bzWarmClaim661(); } catch (eW) {}
    }
    if (waited > 15000) { FX_AV.state = 'error'; fxAvailSet('error', FX_AV_BAD, host); }
    else { FX_AV.state = 'checking'; fxAvailSet('checking', 'Checking whether that username is free\u2026', host); }
  }
  function fxAvail(host) { try { fxAvailCheck(host); } catch (e) {} }

  /* Step 2's own controls: the two assistants, the eight tools and the consent tick. The marks
     are the app's own artwork (it publishes them as svg), the words are the app's own, and a
     press calls the app's own pick so the member's choice is the app's choice. */
  var FX2_A = [
    { id: 'instinct', name: 'Instinct', st: 'beta', off: false },
    { id: 'muse', name: 'Muse', st: 'Soon', off: true }
  ];
  var FX2_M = [
    { id: 'claude_code', name: 'Claude Code', st: 'soon', off: false },
    { id: 'cursor', name: 'Cursor', st: 'soon', off: false },
    { id: 'vscode', name: 'VS Code', st: 'soon', off: false },
    { id: 'chatgpt', name: 'ChatGPT', st: 'soon', off: false },
    { id: 'gemini_cli', name: 'Gemini CLI', st: 'soon', off: false },
    { id: 'codex', name: 'Codex', st: 'soon', off: false },
    { id: 'windsurf', name: 'Devin', st: 'soon', off: false },
    { id: 'zed', name: 'Zed', st: 'soon', off: false }
  ];
  function fx2Mark(id) {
    try {
      var m = window.BZ && window.BZ.MARKS ? window.BZ.MARKS['xAs_' + id] : '';
      return m ? String(m) : '';
    } catch (e) { return ''; }
  }
  /* The card the app itself has marked, which is what its own step-2 Next reads. */
  function fx2Card() {
    try {
      var on = document.querySelector('#xAsI button.on, #xAsI button[aria-pressed="true"], #xAsM button.on, #xAsM button[aria-pressed="true"]');
      if (on && on.id) return String(on.id).replace('xAs_', '');
    } catch (e) {}
    return '';
  }
  function fx2Picked() {
    /* The tool the member chose: the card the app has marked, then the record the app keeps. */
    var c = fx2Card();
    if (c) return c;
    var p = apiCall('pick');
    return p ? String(p) : '';
  }
  /* 2121: the light red frame lives on the soon tile the member tapped. One tile at a time: tapping
     the same tile again, tapping another soon tile, or choosing Instinct clears it. */
  var FX_SOON = '';
  function fxSoonMark(id) {
    var box = document.getElementById('bzFxPn');
    if (!box) return;
    Array.prototype.forEach.call(box.querySelectorAll('.bz2t'), function (o) {
      var mine = !!id && o.getAttribute('data-tool') === id;
      if (mine !== o.classList.contains('bzsoon')) o.classList.toggle('bzsoon', mine);
    });
  }
  /* 2122: while a soon tile is chosen the consent row and the skip line give way to one red
     message, and the foot stays shut. The consent row keeps its own node - it is hidden, not
     thrown away - so the tick, the tiles and the foot never move. */
  function fxSoonMsg() {
    var box = document.getElementById('bzFxPn');
    if (!box) return;
    var ac = box.querySelector('#p2c'), on = !!FX_SOON;
    var sm = box.querySelector('#bz2soonmsg');
    if (ac && !sm) {
      sm = document.createElement('div');
      sm.id = 'bz2soonmsg';
      sm.textContent = 'Coming soon. Choose another tool to carry on.';
      ac.parentNode.insertBefore(sm, ac.nextSibling);
    }
    if (ac) ac.style.display = on ? 'none' : '';
    if (sm) sm.style.display = on ? 'block' : 'none';
    /* The skip line goes the same way as the consent row, and keeps its space so nothing moves.
       Whatever it had before is put back when the message goes, so a value the page set itself is
       never lost. */
    var sk = box.querySelector('#fxSkip');
    if (sk) {
      if (on) { if (sk.__bzVis === undefined) sk.__bzVis = sk.style.visibility; sk.style.visibility = 'hidden'; }
      else if (sk.__bzVis !== undefined) { sk.style.visibility = sk.__bzVis; sk.__bzVis = undefined; }
    }
    var nb = box.querySelector('#fxNext button[data-bz="mine"]');
    if (nb) {
      var dis = false;
      try { dis = fxPnGate(2); } catch (eG) { dis = on; }
      if (dis !== nb.disabled) nb.disabled = dis;
    }
  }
  function fxSoonApply() {
    /* 2122: a soon tile and a picked tool are never both marked. Tapping a soon tile clears the
       app's own pick through the app's own function, so nothing looks chosen while the red message
       is up. The reverse order is untouched: picking an available tool clears the frame and the
       message. */
    if (FX_SOON) {
      try { if (fx2Card() && typeof window.pickTool === 'function') window.pickTool(''); } catch (eC) {}
      try { if (typeof window.__bzPickPaint === 'function') window.__bzPickPaint(); } catch (eP) {}
      try { fx2Paint(document.getElementById('bzFxPn')); } catch (eP2) {}
    }
    try { fxSoonMark(FX_SOON); } catch (eA1) {}
    try { fxSoonMsg(); } catch (eA2) {}
  }
  function fx2Tile(t) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'bz2t';
    b.setAttribute('data-tool', t.id);
    b.innerHTML = '<span class="ic">' + fx2Mark(t.id) + '</span><span class="nm">' + t.name + '</span>' +
      (t.st ? '<i class="st">' + t.st + '</i>' : '');
    if (!t.off) {
      b.addEventListener('click', function () {
        /* v2086: the press lands on the tile the layer draws, and the layer makes the pick with
           its own call (APP.pickTool, the app's own card underneath) while the app has not already
           marked this one. Read before anything is written: the record below would otherwise
           answer for the card and the press would be skipped. */
        /* 2121/2122: a tool the app still calls soon is not a choice. Its press shows the light red
           frame and the red message, and it makes no pick at all - so a soon tile and a picked tool
           are never both marked, in either order. Any pick already made is cleared by fxSoonApply
           through the app's own pickTool. A real tool is picked exactly as before, and picking it
           clears the frame and the message. */
        if (t.st && /^soon$/i.test(String(t.st))) {
          FX_SOON = (FX_SOON === t.id) ? '' : t.id;
        } else {
          var had = fx2Card();
          try { if (had !== t.id) APP.pickTool(t.id); } catch (eR) {}
          /* The app's own record of the choice, through its published function. */
          apiCall('setPick', t.id);
          try { if (typeof window.__bzPickPaint === 'function') window.__bzPickPaint(); } catch (ePP) {}
          try { fx2Paint(document.getElementById('bzFxPn')); } catch (e2) {}
          FX_SOON = '';
        }
        fxSoonApply();
      });
    } else {
      /* v2086: a tile that cannot be chosen answers the tap itself. Muse is not available yet, so
         it says so where the member's finger is, instead of swallowing the press. */
      b.addEventListener('click', function () {
        var st = b.querySelector('.st');
        if (st && st.textContent !== 'Unavailable') st.textContent = 'Unavailable';
        /* 2121: the tapped soon tile takes a light red frame. Tapping it again takes the frame off. */
        FX_SOON = (FX_SOON === t.id) ? '' : t.id;
        fxSoonApply();
      });
    }
    return b;
  }
  function fx2Paint(box) {
    if (!box) return;
    /* 2122: while a soon tile is chosen nothing looks picked. The app's own record is cleared in
       fxSoonApply; this is the belt beside it, so a repaint can never mark a tool again. */
    var cur = FX_SOON ? '' : fx2Picked();
    Array.prototype.forEach.call(box.querySelectorAll('.bz2t'), function (b) {
      var mine = b.getAttribute('data-tool') === cur;
      if (mine !== b.classList.contains('on')) b.classList.toggle('on', mine);
    });
  }
  function fxS2UI(box) {
    var ai = box.querySelector('#p2i'), am = box.querySelector('#p2m'), ac = box.querySelector('#p2c');
    if (!ai || !am) return;
    /* On a short phone the tiles get shorter instead of the page being shrunk as a whole: the
       tool names and the SOON labels stay at their own size and stay readable. */
    var H = box.clientHeight || window.innerHeight || 736;
    var th = H >= 680 ? 44 : (H >= 600 ? 40 : 36);
    var host2 = box.querySelector('#bzFxInner') || box;
    if (host2.style.getPropertyValue('--bz2h') !== th + 'px') host2.style.setProperty('--bz2h', th + 'px');
    if (!ai.__built) {
      ai.__built = 1;
      ai.className = 'bz2grid';
      FX2_A.forEach(function (t) { ai.appendChild(fx2Tile(t)); });
    }
    if (!am.__built) {
      am.__built = 1;
      am.className = 'bz2grid';
      FX2_M.forEach(function (t) { am.appendChild(fx2Tile(t)); });
    }
    if (ac && !ac.__built) {
      ac.__built = 1;
      var sent = '';
      try {
        var gl = document.querySelector('#gCons label');
        if (gl) sent = String(gl.textContent || '').replace(/\s+/g, ' ').trim();
      } catch (e) {}
      if (!sent) sent = 'I allow my AI agent to send my bots\u2019 task status to this office automatically. I own this account and asked for this connection. I trust Botzaar (botzaar.github.io) and allow it to receive this data.';
      ac.innerHTML = '<label class="bz2c"><input type="checkbox" id="bz2chk"><span>' + sent + '</span></label>';
      var chk = ac.querySelector('#bz2chk');
      chk.addEventListener('change', function () {
        var want = !!chk.checked;
        /* The app's own record of consent, through its published function. The app keys that record
           on the account it has finished reading, so a write made in the first moments after a
           sign-in can land nowhere; it is asked again until the app answers that it is on. */
        if (want) { apiCall('setConsent', true); fxConsentRetry(); }
        /* The app's step-2 Next reads its own tick node, so the tick is set the way the app expects
           to see it as well. */
        try {
          var real = document.getElementById('gChk');
          if (real && !!real.checked !== want) {
            try { real.click(); } catch (eK) {}
            if (!!real.checked !== want) {
              real.checked = want;
              real.dispatchEvent(new Event('change', { bubbles: true }));
              real.dispatchEvent(new Event('input', { bubbles: true }));
            }
          }
        } catch (eC) {}
        try { fxPn(st2now()); } catch (eE) {}
      });
    }
    /* The tick shows the app's own state, never a guess - asked for through its own answer, and
       never put back off while the member's own tick is set: a box that undoes itself under the
       finger is worse than one that waits for the record. */
    try {
      var on2 = !!apiCall('consentOn');
      if (!on2) { var real0 = document.getElementById('gChk'); on2 = !!(real0 && real0.checked); }
      var mine = box.querySelector('#bz2chk');
      if (mine && mine.checked !== on2) mine.checked = on2;
    } catch (eS) {}
    fx2Paint(box);
    fxSoonApply();
  }
  /* The app's own consent record, asked for again until the app says it is on. */
  function fxConsentRetry() {
    var n = 0;
    var iv = setInterval(function () {
      n++;
      if (apiCall('consentOn') === true || n > 8) { clearInterval(iv); return; }
      apiCall('setConsent', true);
      try { fxPn(st2now()); } catch (e) {}
    }, 700);
  }
  function st2now() { try { return fxStep(); } catch (e) { return 2; } }

  /* Step 3's own message box and Copy. The words are the app's own message, read from the app's
     own text; the press copies that text and hands the press to the app's own Copy, so the app
     records that it was copied and the Next gate opens on the app's state, not on a guess. */
  function fx3Text() {
    try {
      if (window.__bzApi && typeof window.__bzApi.message === 'function') {
        var m = String(window.__bzApi.message() || '');
        if (m.trim()) return m.trim();
      }
    } catch (eM3) {}
    try {
      var n = document.getElementById('bz5msgw');
      var v = '';
      if (n) v = (n.value !== undefined && n.tagName !== 'DIV') ? String(n.value || '') : String(n.textContent || '');
      v = v.replace(/\s+\n/g, '\n').trim();
      if (v) return v;
    } catch (e) {}
    /* 2177: the app's own box can be empty at the moment the panel paints page 3 from a back - measured on
       2176, English, 414x736: with #bz5msgw empty the panel drew an empty box and a "Copied" button, and it
       never filled itself, because this function returned '' and fxS3UI only writes non-empty text. The app's
       own message text sits on window.__bzMsgText, the same 1,656 characters it puts in that box on the way
       forward, so the box is filled from it and the member can always copy the message. */
    try {
      var mt = String(window.__bzMsgText || '').replace(/\s+\n/g, '\n').trim();
      if (mt) return mt;
    } catch (eM4) {}
    return '';
  }
  /* Whether the app has recorded that the message was copied, from its own answer. */
  function fx3Copied() {
    var c = apiCall('copied');
    if (typeof c === 'boolean') return c;
    try { return document.body.className.indexOf('bz3copied') >= 0; } catch (e) { return false; }
  }
  function fx3Copy(text) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(text); return true; }
    } catch (e) {}
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('style', 'position:fixed;left:-9999px;top:0');
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e2) {}
      if (ta.parentNode) ta.parentNode.removeChild(ta);
      return ok;
    } catch (e3) { return false; }
  }
  function fxS3UI(box) {
    var m = box.querySelector('#p3m'), c = box.querySelector('#p3c');
    if (!m || !c) return;
    if (!m.__built) { m.__built = 1; m.innerHTML = '<div id="bz3box"></div>'; }
    var boxTxt = m.querySelector('#bz3box');
    /* The box takes the room the page has, the type comes down to about 9px, and Copy stays
       fully visible: the message is long and it is read, not scanned. */
    /* The box keeps one fixed modest height and scrolls its own text; the height comes from
       the #bz3box rule, so nothing writes an inline max-height over it. */
    try { if (boxTxt && boxTxt.style.maxHeight) boxTxt.style.maxHeight = ''; } catch (eR3) {}
    var t = fx3Text();
    if (boxTxt && t && (boxTxt.textContent || '') !== t) boxTxt.textContent = t;
    if (!c.__built) {
      c.__built = 1;
      var b = document.createElement('button');
      b.type = 'button';
      b.id = 'bz3copy';
      b.textContent = fxT('Copy message for my AI agent');
      b.addEventListener('click', function () {
        var ok3 = fx3Copy(fx3Text());
        /* The app's own record that this page's message was copied; its Next has no other guard. */
        apiCall('setCopied', true);
        try { c.__done = !!ok3; } catch (eD3) {}
        try { fxPn(st2now()); } catch (eP) {}
      });
      c.appendChild(b);
    }
    var btn = c.querySelector('#bz3copy');
    if (btn) {
      var copied = fx3Copied() || !!c.__done;
      var want = copied ? fxT('Copied') : fxT('Copy message for my AI agent');
      if ((btn.textContent || '') !== want) btn.textContent = want;
      if (copied !== btn.classList.contains('done')) btn.classList.toggle('done', copied);
    }
  }

  /* Step 4's own Generate, key box, Copy key and hint. The key itself is the app's, read from
     the app's own key text; Generate asks the app to mint one, and Copy copies it and tells the
     app it was copied. */
  function fx4Key() {
    try {
      if (window.__bzApi && typeof window.__bzApi.key === 'function') {
        var k4 = String(window.__bzApi.key() || '');
        if (k4.trim()) return k4.trim();
      }
    } catch (eK4) {}
    try {
      var n = document.getElementById('bz5key');
      if (!n) return '';
      var v = (n.value !== undefined && n.tagName !== 'DIV' && n.tagName !== 'CODE') ? String(n.value || '') : String(n.textContent || '');
      return v.replace(/\s+/g, ' ').trim();
    } catch (e) { return ''; }
  }
  /* 2183: whether page 4 has a key is decided by the key, not by an English sentence. The old test compared
     the box's text with "no key yet", so on an Arabic page the localised placeholder counted as a real key:
     Copy stayed live and copied the placeholder, and Generate said "create another". Three language-neutral
     facts decide it now: the app's own answer when it gives one, the box being empty, and the box holding
     the layer's own placeholder for this language. A real key is a single unbroken token of 20 or more
     characters, which no placeholder in any language is. */
  function fx4HasKey() {
    try {
      if (window.__bzApi && typeof window.__bzApi.key === 'function') {
        if (String(window.__bzApi.key() || '').trim()) return true;
      }
    } catch (eHK) {}
    var v = String(fx4Key() || '').trim();
    if (!v) return false;
    try { if (v === String(fxT('No key yet.') || '').trim()) return false; } catch (eHK2) {}
    return !/\s/.test(v) && v.length >= 20;
  }

  function fxS4UI(box) {
    var g = box.querySelector('#p4g'), k = box.querySelector('#p4k'), c = box.querySelector('#p4c'), h = box.querySelector('#p4h');
    if (!g || !k) return;
    if (!g.__built) {
      g.__built = 1;
      var gb = document.createElement('button');
      gb.type = 'button';
      gb.id = 'bz4gen';
      gb.addEventListener('click', function () {
        /* The app's own mint, through its published function: that function presses the app's own
           Generate control while the app still has one, so this is the same mint the app does. */
        var minted = apiCall('mintKey');
        if (!minted) { try { if (typeof window.__bzApiMint === 'function') window.__bzApiMint(); } catch (eG2) {} }
        try { fxPn(st2now()); } catch (eP) {}
      });
      g.appendChild(gb);
    }
    if (!k.__built) { k.__built = 1; k.innerHTML = '<div id="bz4key"></div>'; }
    var kb = k.querySelector('#bz4key');
    var key = fx4Key();
    var noKey = !fx4HasKey();
    var shown = noKey ? fxT('No key yet.') : key;
    if (kb && (kb.textContent || '') !== shown) kb.textContent = shown;
    if (kb && noKey !== kb.classList.contains('empty')) kb.classList.toggle('empty', noKey);
    var gen = g.querySelector('#bz4gen');
    if (gen) {
      var gt = noKey ? fxT('Generate a key') : fxT('Generate again');
      if ((gen.textContent || '') !== gt) gen.textContent = gt;
    }
    if (c && !c.__built) {
      c.__built = 1;
      var cb = document.createElement('button');
      cb.type = 'button';
      cb.id = 'bz4copy';
      cb.textContent = fxT('Copy the key');
      cb.addEventListener('click', function () {
        /* 2180: no key, no copy. Until this, a press with no key handed the words "No key yet." to the
           clipboard and told the member it had copied the key. The key is read at press time, not from
           the render, so a key made in the same session is copied. */
        if (!fx4HasKey()) return;
        var ok4 = fx3Copy(fx4Key());
        try { c.__done4 = !!ok4; } catch (eD4) {}
        try { fxPn(st2now()); } catch (eP) {}
      });
      c.appendChild(cb);
    }
    if (c) {
      var cb2 = c.querySelector('#bz4copy');
      if (cb2) {
        /* 2180: with no key the button is shut and greyed, and it cannot show Copied for a copy that
           never happened. */
        if (cb2.disabled !== noKey) cb2.disabled = noKey;
        fxPin(cb2, noKey ? 'opacity:.45!important;cursor:default!important' : 'opacity:1!important;cursor:pointer!important');
      }
      var copied4 = !noKey && (!!apiCall('keyCopied') || !!c.__done4);
      if (cb2) {
        var want4 = copied4 ? fxT('Copied') : fxT('Copy the key');
        if ((cb2.textContent || '') !== want4) cb2.textContent = want4;
        if (copied4 !== cb2.classList.contains('done')) cb2.classList.toggle('done', copied4);
      }
    }
    if (h) {
      var hint = '';
      try { var hh = document.getElementById('bz5khint'); if (hh) hint = String(hh.textContent || '').replace(/\s+/g, ' ').trim(); } catch (eH2) {}
      if ((h.textContent || '') !== hint) h.textContent = hint;
      h.style.display = hint ? 'block' : 'none';
    }
  }

  /* Step 5's own two fields. The app's own fields stay in its sheet and are written to on every
     keystroke, so the app's availability check, its claim and its gate all see what was typed. */
  function fxS5UI(box, appU, appN) {
    var u = box.querySelector('#p5u'), n = box.querySelector('#p5n');
    if (!u || !n) return;
    if (!u.__built) {
      u.__built = 1;
      var iu = document.createElement('input');
      iu.id = 'bzFxU';
      iu.type = 'text';
      iu.autocomplete = 'off';
      iu.setAttribute('autocapitalize', 'none');
      iu.setAttribute('spellcheck', 'false');
      iu.setAttribute('maxlength', '20');
      iu.addEventListener('input', function () { fxS5Mirror(iu, n.querySelector('#bzFxN'), appU, appN); });
      u.appendChild(iu);
    }
    if (!n.__built) {
      n.__built = 1;
      var in2 = document.createElement('input');
      in2.id = 'bzFxN';
      in2.type = 'text';
      in2.autocomplete = 'off';
      in2.setAttribute('maxlength', '20');
      in2.addEventListener('input', function () { fxS5Mirror(u.querySelector('#bzFxU'), in2, appU, appN); });
      n.appendChild(in2);
    }
    var fu = u.querySelector('#bzFxU'), fn = n.querySelector('#bzFxN');
    /* The app's values are the truth: when the app fills or clears them, the layer shows that. */
    try {
      /* Once Enter office has been pressed the app clears its own username field while it takes
         the claim; that is not the member clearing it, so it is never mirrored into the field on
         screen. */
      if (!FX_ENTER && fu && appU && document.activeElement !== fu && appU.value !== fu.value) fu.value = appU.value;
      if (fn && appN && document.activeElement !== fn && appN.value !== fn.value) fn.value = appN.value;
      if (FX_ENTER && fu && !fu.value && FX_ENTER_U) fu.value = FX_ENTER_U;
    } catch (e5) {}
    fxs(fu, F1_FIELD);
    fxs(fn, F1_FIELD);
  }
  function fxS5Mirror(fu, fn, appU, appN) {
    try {
      if (fu && appU && appU.value !== fu.value) {
        appU.value = fu.value;
        appU.dispatchEvent(new Event('input', { bubbles: true }));
        appU.dispatchEvent(new Event('change', { bubbles: true }));
      }
    } catch (e1) {}
    try {
      if (fn && appN && appN.value !== fn.value) {
        appN.value = fn.value;
        fn.dispatchEvent(new Event('input', { bubbles: true }));
        fn.dispatchEvent(new Event('change', { bubbles: true }));
      }
    } catch (e2) {}
  }

  function fxPnStyle(st, box) {
    /* The File's status words beside each tool: small, upper case, quiet. */
    try {
      var tw = box.querySelectorAll('#xAsI *, #xAsM *');
      for (var ti = 0; ti < tw.length; ti++) {
        var tn = tw[ti];
        if (tn.children.length) continue;
        if (/^(beta|soon)$/i.test((tn.textContent || '').trim())) fxPin(tn, P1_STAT);
      }
    } catch (eW) {}
    /* The tiles carry the File's own icon size, name size and colours; the app rewrites its inline
       styles on every pass, so they are pinned here on every pass too. */
    if (st === 3) { try { fxS3UI(box); } catch (e3u) {} }
    if (st === 4) { try { fxS4UI(box); } catch (e4u) {} }
    if (st === 2) {
      try { fxS2UI(box); } catch (e2u) {}
      try {
        var tiles = box.querySelectorAll('#xAsI button, #xAsM button');
        for (var bi = 0; bi < tiles.length; bi++) {
          var tb2 = tiles[bi], stw = tb2.querySelector('i');
          if (stw && tb2.lastElementChild !== stw) tb2.appendChild(stw);
          var ic = tb2.children[0];
          if (ic) fxPin(ic, 'box-sizing:border-box!important;width:29.5px!important;height:29.5px!important;min-width:29.5px!important;' +
            'max-width:29.5px!important;flex:0 0 29.5px!important;border-radius:0!important;background:none!important');
          var nm2 = tb2.children[1];
          var nmTxt = nm2 ? (nm2.textContent || '').trim() : '';
          if (ic && /^muse$/i.test(nmTxt)) {
            /* The Muse mark is an inline svg filled with currentColor, so the colour is the fix. */
            fxPin(ic, 'color:#ffffff!important');
            var mk2 = ic.querySelector('svg, img');
            if (mk2) fxPin(mk2, 'color:#ffffff!important;fill:#ffffff!important;opacity:1!important');
          }
          if (nm2) fxPin(nm2, 'font-family:Inter,system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif!important;font-size:10.5px!important;line-height:1!important;' +
            'font-weight:400!important;color:#ffffff!important;letter-spacing:0!important;font-style:normal!important;' +
            'white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important');
          if (stw) fxPin(stw, 'font-family:Inter,system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif!important;font-size:6.2px!important;font-weight:400!important;' +
            'text-transform:uppercase!important;letter-spacing:.12em!important;color:#9db0d6!important;' +
            'font-style:normal!important;line-height:1!important');
        }
      } catch (eT) {}
    }

    if (st === 5) {
      try { fxS5UI(box, document.getElementById('xGi'), document.getElementById('xGnm')); } catch (e5u) {}
      /* The username is letters only, 3 to 20. The field's own rule and the line under it are set
         here, and the same rule is what the foot's gate reads. */
      var u5i = box.querySelector('#xGi') || el('xGi');
      if (u5i) {
        if (u5i.getAttribute('pattern') !== '[A-Za-z]{3,20}') u5i.setAttribute('pattern', '[A-Za-z]{3,20}');
        if (u5i.getAttribute('minlength') !== '3') u5i.setAttribute('minlength', '3');
        if (u5i.getAttribute('maxlength') !== '20') u5i.setAttribute('maxlength', '20');
        if (u5i.getAttribute('autocapitalize') !== 'none') u5i.setAttribute('autocapitalize', 'none');
      }
      var uh5 = box.querySelector('#bz5uHint') || el('bz5uHint');
      if (uh5 && (uh5.textContent || '').trim() !== '3 to 20 letters only.') uh5.textContent = '3 to 20 letters only.';
      fxAvail(box);
      /* A tall phone gives this page more room than the form needs. Left alone, the slack piled
         up as one empty band between the boss tiles and Enter office, and it grew with the
         screen. The form now takes that room: it moves down a little and its own gaps open up,
         so the space under the tiles stays the design's own instead of stretching. The room
         measured here is the real one on this screen, so a screen that already fits keeps the
         layout it has (spare is zero) - the short phones and the reference size do not move. */
      var v5b = box.querySelector('#bzFxBody'), v5i = box.querySelector('#bzFxInner');
      if (v5b && v5i) {
        var v5lbl = box.querySelectorAll('#bzFxInner > .lbl');
        /* Read the form at its own size first: the marks this rule leaves are taken off, so the
           reading never depends on what an earlier pass did. */
        v5i.style.marginTop = '0px';
        Array.prototype.forEach.call(v5lbl, function (l, i) { l.style.marginTop = (i ? 11 : 0) + 'px'; });
        var v5br = v5b.getBoundingClientRect(), v5ir = v5i.getBoundingClientRect();
        var v5vh = window.innerHeight || document.documentElement.clientHeight || 0;
        /* The room this page gets is the screen's, not the form's: taking it from the form's own
           height would move the page every time a line of it appears or goes. Up to the height
           the design is drawn at nothing happens, so the reference layout and the short phones
           keep exactly what they had. */
        var v5spare = Math.round(v5vh - FX_REFH);
        if (!(v5spare > 4)) v5spare = 0;
        /* Never open the form into the foot: what is left below it is the body's own room. */
        var v5room = Math.round(v5br.bottom - v5ir.bottom) - 24;
        if (v5spare > v5room) v5spare = v5room > 0 ? v5room : 0;
        var v5above = Math.round(v5spare * 0.6), v5spread = v5spare - v5above;
        var v5add = v5lbl.length ? Math.round(v5spread / v5lbl.length) : 0;
        Array.prototype.forEach.call(v5lbl, function (l, i) { l.style.marginTop = ((i ? 11 : 0) + v5add) + 'px'; });
        var wantT = v5above + 'px';
        if (v5i.style.marginTop !== wantT) v5i.style.marginTop = wantT;
      }
      /* The boss figure that is chosen carries the green frame; the other one never does. */
      /* The two figures are found inside their own slot: the app can hold a second copy of the
         same id, and the tiles on screen are the ones in this page. */
      /* The boss tiles are found by what they show, every pass, never by a saved reference: the
         app rebuilds them and keeps a second copy of their ids, so the only reliable handle is
         the figure each one draws. */
      var figs5 = [];
      Array.prototype.forEach.call(box.querySelectorAll('button'), function (n) {
        var im = n.querySelector('img');
        var t = ((n.textContent || '') + ' ' + (im ? im.alt : '')).toLowerCase();
        if (/boy|girl/.test(t)) figs5.push(n);
      });
      var b5 = null, g5 = null;
      figs5.forEach(function (n) {
        var im = n.querySelector('img');
        var t = ((n.textContent || '') + ' ' + (im ? im.alt : '')).toLowerCase();
        if (!b5 && /boy/.test(t)) b5 = n;
        else if (!g5 && /girl/.test(t)) g5 = n;
      });
      [['xFb', 'boy', b5], ['xFg', 'girl', g5]].forEach(function (row) {
        var n = row[2];
        if (!n || n.__bzPick) return;
        n.__bzPick = 1;
        /* The whole tile is the target: the picture, the label and the empty space beside them all
           choose this boss. The press is forwarded to the app's own control, because it is the
           app's choice that has to change, not only the layer's mark. */
        n.addEventListener('click', function () {
          if (FX_FWD) return;
          FX_PICK = row[1];
          try {
            var all = document.querySelectorAll('#' + n.id), app = null;
            for (var i = 0; i < all.length; i++) {
              if (all[i] !== n && !(all[i].closest && all[i].closest('#bzFxPn'))) app = all[i];
            }
            if (app) fxPress(app); else fxPress(n);
          } catch (eT) {}
        }, true);
        n.addEventListener('pointerup', function () { if (FX_FWD) return; FX_PICK = row[1]; }, true);
      });
      var pick = FX_PICK;
      if (!pick) { try { pick = String(window.__bzAv || ''); } catch (eP) {} }
      if (!pick) {
        if (b5 && /(^|\s)(on|sel|chosen|active)(\s|$)/.test(String(b5.className || ''))) pick = 'boy';
        else if (g5 && /(^|\s)(on|sel|chosen|active)(\s|$)/.test(String(g5.className || ''))) pick = 'girl';
      }
      if (pick) FX_PICK = pick;
      /* "Pick one avatar" is only true while nothing is chosen: the moment a tile is marked it
         stops asking for something he has already done. */
      var ah5 = null;
      Array.prototype.forEach.call(box.querySelectorAll('div,span,p'), function (n) {
        if (!ah5 && !n.children.length && /pick one avatar/i.test(n.textContent || '')) ah5 = n;
      });
      if (!ah5) ah5 = box.querySelector('#xGah') || el('xGah');
      if (ah5) {
        fxPin(ah5, pick ? (P1_HINT + ';display:none!important') : P1_HINT);
        /* The app writes its own inline !important styles on that line and wipes a pinned hide,
           so while a boss is chosen it is taken out of the page altogether. */
        if (pick && ah5.parentNode) { try { ah5.parentNode.removeChild(ah5); } catch (eAH) {} }
      }
      /* 2168: one tick, not two. This block drew a .bz5chk badge of its own here, and the stylesheet
         already draws a ::after badge on the same corner of the same tile, so a picked boss showed two
         teal checks stacked on each other - his words: "there should be one tick, not two". The
         stylesheet's badge is the one that stays: it is a pseudo-element of the tile, positioned from
         the tile itself, so it cannot drift off the tile it marks and it needs no measuring. Only the
         frame below is still drawn from the tile's real box. */
      var stray5 = document.querySelector('.bz5chk');
      if (stray5 && stray5.parentNode) stray5.parentNode.removeChild(stray5);
      var tile5 = pick === 'boy' ? b5 : (pick === 'girl' ? g5 : null);
      if (!tile5) {
        var frOld = document.getElementById('bzPickFrame');
        if (frOld) frOld.style.display = 'none';
      }
      else {
        var tr5 = tile5.getBoundingClientRect();
        /* The app writes its own inline !important styles on these tiles, so a frame drawn by the
           layer is the only mark that cannot be wiped: it is positioned from the tile's own box
           on every pass, and it is the only one on the page. */
        var fr5 = document.getElementById('bzPickFrame');
        if (!fr5) {
          fr5 = document.createElement('div');
          fr5.id = 'bzPickFrame';
          fr5.setAttribute('style', 'position:fixed;pointer-events:none;z-index:8;border:1px solid #5fd0c4;' +
            'border-radius:12px;box-shadow:0 0 0 1px rgba(95,208,196,.35)');
          (document.getElementById('bzFxPn') || document.body).appendChild(fr5);
        }
        if (tr5.width > 1) {
          fr5.style.left = Math.round(tr5.left) + 'px';
          fr5.style.top = Math.round(tr5.top) + 'px';
          fr5.style.width = Math.round(tr5.width) + 'px';
          fr5.style.height = Math.round(tr5.height) + 'px';
          fr5.style.display = 'block';
        } else { fr5.style.display = 'none'; }
      }
    }
    /* The app's own scroll cue is not in the File. */
    if (st === 3) {
      try {
        var all = box.querySelectorAll('#bzFxBody *, #bzFxFoot *');
        for (var ai = 0; ai < all.length; ai++) {
          var an = all[ai];
          if (!an.children.length && /more below/i.test(an.textContent || '')) an.style.setProperty('display', 'none', 'important');
        }
      } catch (eM) {}
    }
    var sb0 = document.querySelector('#fxSkip > button');
    if (sb0) fxPin(sb0, P1_SKIP);
    var lab = document.querySelector('#gCons label');
    if (lab) fxPin(lab, P1_TICK);
    var chk = el('gChk');
    if (chk) fxTickPin(chk);
    var gi = el('xGi'), gn = el('xGnm');
    if (gi) fxPin(gi, P1_FIELD);
    if (gn) fxPin(gn, P1_FIELD);
    var cp = el('bz5copy');
    if (cp) fxPin(cp, P1_SOLID);
    var gn2 = el('bz5gen');
    if (gn2) fxPin(gn2, P1_TEAL36);
    var ck = el('bz5copyk');
    if (ck) fxPin(ck, P1_GHOST);
    ['bz5khint', 'bz5uHint', 'bzNameHint', 'xGe', 'xGah', 'bzNameErr'].forEach(function (id) {
      var e = el(id);
      if (e) fxPin(e, P1_HINT);
    });
    /* The need line on step 5 is the File's amber one. */
    var need = el('xGn');
    if (need) {
      /* The File's amber line belongs to a form that is not finished yet: it goes away the moment
         Enter office is live, and comes back if the form stops being valid. */
      /* He does not want the sentence on screen at all: the field hints and the greyed Enter
         office already say what is missing. The element is kept and hidden, never drawn. */
      fxPin(need, P1_NEED + ';display:none!important');
    }
    var f1 = el('xFb'), f2 = el('xFg');
    if (f1) fxPin(f1, P1_FIG);
    if (f2) fxPin(f2, P1_FIG);
  }

  /* The app's own Enter office. __bzGateEnter is the app's own handler, so the username claim and
     the finish are the app's own work. The app's published enterOffice() only turns the step to 7
     and shows the office, which would open it with the username unclaimed, so it is not used. */
  function fxEnterOffice() {
    if (typeof window.__bzGateEnter !== 'function') return false;
    try {
      var r = window.__bzGateEnter();
      if (r && typeof r.then === 'function') r.catch(function () {});
      return true;
    } catch (e) { return false; }
  }
  /* How long the loading page may stand still before it refreshes itself. */
  var FX_LOAD_MAX = 15000;
  /* A document that opened straight into the loading page gets a shorter one: the press has
     already been waited on once. */
  var FX_LOAD_MAX2 = 12000;
  /* One refresh. After it the screen still ends - the panel comes back with the username in it -
     so nobody is ever left on a loading page that is not going anywhere. */
  var FX_LOAD_TRIES = 1;

  /* The press's hold ends with the loading page: the flag and the budget go with it, so no later
     visit can be shown a loading page for a press that is long over. */
  function fxLoadEnd() {
    try { sessionStorage.removeItem('bzOfficeHold'); sessionStorage.removeItem('bzLdTry'); } catch (eI2) {}
    FXLd.on = 0;
    FXLd.watch = 0;
    FX_ENTERING = 0;
  }
  /* The loading page comes down, and the hold it was carrying goes with it. */
  function fxLoadDone() {
    try { if (FXLd.iv) { clearInterval(FXLd.iv); FXLd.iv = 0; } } catch (eI0) {}
    try { fxLoadOff(); } catch (eI1) {}
    fxLoadEnd();
  }
  /* Taken down after the frame that drew the office, never on top of a half-drawn one. */
  function fxLoadReveal() {
    try {
      requestAnimationFrame(function () {
        requestAnimationFrame(function () { fxLoadDone(); });
      });
    } catch (eR0) { fxLoadDone(); }
  }
  /* The loading page has stopped: it refreshes itself rather than sitting there. */
  function fxLoadRefresh() {
    var n = 0;
    try { n = parseInt(sessionStorage.getItem('bzLdTry') || '0', 10) || 0; } catch (e1) {}
    /* 2081: the loading page no longer reloads the document. A refresh here is what the member saw as a
       frozen screen for about five seconds and then the page jumping. It comes down the way the branch
       below already brings it down, so whatever has been drawn is what he is looking at. */
    if (n < FX_LOAD_TRIES) {
      try { sessionStorage.setItem('bzLdTry', String(n + 1)); sessionStorage.setItem('bzOfficeHold', String(Date.now())); } catch (e2) {}
      try { location.reload(); return; } catch (e3) {}
    }
    /* The refresh did not open it either: the panel comes back with the username still in it. */
    fxLoadDone();
    FX_ENTER = 0;
    /* 2145: the loader gave up and the panel is coming back, so the press is over: the latch goes with
       it, and the member can work the steps again. */
    FX_OFFICE_PRESS = 0;
    try { if (FX_ENTER_U) { var ub5 = document.querySelector('#bzFxU'); if (ub5 && !ub5.value) ub5.value = FX_ENTER_U; } } catch (eU5) {}
  }
  /* Watches the loading page: it stays up while the office is being drawn, comes down once the
     office and the profile are on screen, and refreshes itself if it stops moving. It runs on the
     frame loop, not on a timer: the office rebuilds its own page on the way in and a timer of ours
     does not always survive that, which is how a loading page was left standing over the office. */
  function fxLoadWatch(max) {
    FXLd.max = max || FX_LOAD_MAX;
    if (FXLd.watch) return;
    FXLd.watch = 1;
    var t0 = (new Date()).getTime();
    var tick = function () {
      if (!FXLd.watch) return;
      var st = 0;
      try { st = fxStep(); } catch (e) {}
      /* Back on a page before the office: the loading page comes down at once. */
      if (st && st < 5) { fxLoadDone(); return; }
      /* The office and the profile are drawn. */
      try { if (fxOfficeReady()) { fxLoadReveal(); return; } } catch (eR5) {}
      /* Held until the office is really on screen. */
      try { if (FXLd.on && !document.getElementById('bzLd2')) fxLoadOn('Opening your office\u2026'); } catch (eR6) {}
      if ((new Date()).getTime() - t0 >= (FXLd.max || FX_LOAD_MAX)) { fxLoadRefresh(); return; }
      try { requestAnimationFrame(tick); } catch (eFr2) { setTimeout(tick, 60); }
    };
    try { requestAnimationFrame(tick); } catch (eFr) { setTimeout(tick, 60); }
  }
  /* The figure the member chose on this page, from the app's own tile and its stored choice. */
  function fxBossPick() {
    try {
      if (window.__bzAv) return 'av';
      var b = document.getElementById('xFb'), g = document.getElementById('xFg');
      if (b && /(^|\s)(on|sel|chosen|active)(\s|$)/.test(String(b.className || ''))) return 'boy';
      if (g && /(^|\s)(on|sel|chosen|active)(\s|$)/.test(String(g.className || ''))) return 'girl';
    } catch (e) {}
    var bf = apiCall('boss');
    return bf ? String(bf) : '';
  }

  function fxPn(st) {
    var pg = PN[st];
    if (!pg) return;
    var box = fxPnBuild(st);
    if (!box) return;
    if (st !== 2) { FX_SOON = ''; }
    /* Nothing of the app's own pages shows: they are made invisible, never removed, because
       the app reads its own markup to know where it is. */
    ['gate', 'bz5', 'xGate', 'gS2', 'xAs', 'gS1', 'bzS2'].forEach(function (id) {
      var e = el(id);
      if (!e) return;
      fxp(e, 'opacity', '0');
      fxp(e, 'pointer-events', 'none');
    });
    try { fxInstinctMark(); } catch (eIm) {}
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
    /* One button per control, always the layer's own: it is created once and never removed, so its
       width and its place cannot change while the page sits still. The app's own controls are kept
       beside it, hidden, and every press is a real pointer sequence on the app's control - the
       control that acts is still the app's, but the member only ever sees one button. */
    if (fs) { fxPnOwn(realB, fs); if (realB) fxPin(realB, 'display:none!important'); }
    if (fn) { fxPnOwn(realN0, fn); if (realN0) fxPin(realN0, 'display:none!important'); }
    if (fk) {
      if (!pg.skip) fk.style.display = 'none';
      else if (realK) {
        /* 2181: the app's own skip control is NOT carried into the foot. It used to be, and the styling pass
           then put it back on screen beside the layer's own button, so page 2 printed the line twice - once
           in English on an Arabic page. Measured on 2179: with the app's node out of the foot the line shows
           once, translated, and it does not return. The press does not need it: the layer's own button drives
           the app's own paint itself. */
        try { if (realK.parentNode === fk) fk.removeChild(realK); } catch (eK82) {}
        fxPin(realK, 'display:none!important');
      }
    }
    if (fs && !fs.querySelector('button[data-bz="mine"]')) {
      var bb = document.createElement('button');
      bb.type = 'button'; bb.className = 'back2'; bb.setAttribute('data-bz', 'mine');
      bb.setAttribute('aria-label', 'Back'); bb.innerHTML = '&#8249;';
      bb.addEventListener('click', function () {
        if (st === 2) return;
        /* 2164: page 5's arrow does what browser back does, on every path. Back is computed by the app's own
           popstate handler, so the arrow hands that handler the same event the browser would instead of
           pressing a control that is not there (this page's old target was 'xGk', which this build never
           had, which is why the arrow did nothing). With the skip mark set that handler returns to page 2;
           without it, page 4 - exactly as the browser's own back does. If the event cannot be dispatched,
           the app's own step-5 back control is pressed instead. */
        /* 2176: every sign-up page's arrow does what browser back does, not just page 5's. The page table's
           back targets for 3 and 4 are wrappers the app does not render - measured on 2175 at step 4:
           #bz5kback exists but is display:none at 0x0 (class backhdr), and #bz5back is not in the DOM at
           all - so pressing them moved nothing: the panel stayed on 4 and data-step stayed 4. The app's own
           back, which is what a browser back runs, is measured to repaint the panel on 3, 4 and 5, so the
           arrow hands it the same event here. */
        if (st >= 3) {
          var done5 = false;
          try { window.dispatchEvent(new PopStateEvent('popstate', { state: null })); done5 = true; } catch (e5b) {}
          if (!done5) fxPress(el('bz5back'));
          return;
        }
        fxPress(el(pg.back));
      });
      fs.appendChild(bb);
    }
    /* 2121/2122: step 2 has no Back - it is the first page after signing in, so there is nothing
       behind it - and with the arrow out of the row the Next button sits in the middle of the page
       instead of a little to the right. Only the foot row changes; the tiles, the consent slot and
       the foot's own place are untouched. */
    var mineB = fs ? fs.querySelector('button[data-bz="mine"]') : null;
    if (mineB) {
      if (st === 2) {
        /* The arrow's own rule in this sheet is display:flex!important, so the value has to be
           written important too, or the button stays in the row. */
        mineB.style.setProperty('display', 'none', 'important');
        mineB.style.pointerEvents = 'none';
        mineB.setAttribute('aria-hidden', 'true');
        mineB.setAttribute('tabindex', '-1');
      } else {
        mineB.style.removeProperty('display');
        mineB.style.pointerEvents = '';
        mineB.removeAttribute('aria-hidden');
        mineB.removeAttribute('tabindex');
      }
    }
    var mineN = fn ? fn.querySelector('button[data-bz="mine"]') : null;
    if (fn && !mineN) {
      mineN = document.createElement('button');
      mineN.type = 'button';
      mineN.setAttribute('data-bz', 'mine');
      mineN.textContent = fxT(pg.nextLabel || (st === 5 ? 'Enter office' : 'Next'));
      mineN.addEventListener('click', function () {
        if (fxPnGate(st)) return;
        /* Enter office: the office is not shown until it is drawn. */
        if (st === 5) {
          /* The loading page goes up first, before anything else in this press. It was built
             while the member was still on this page, so this is one node going on screen. */
          try { fxLoadOn('Opening your office\u2026'); } catch (eL0) {}
          /* The app reloads itself on the way to the office: the flag carries the loading screen
             into the new document, so the office is never seen half drawn on either side. */
          try { sessionStorage.setItem('bzOfficeHold', String(Date.now())); } catch (eOH) {}
          if (FX_ENTERING) return;
          FX_ENTERING = 1;
          try {
            var ub = document.querySelector('#bzFxU');
            FX_ENTER = 1; FX_ENTER_U = ub ? String(ub.value || '') : '';
            /* 2145: the press is the latch. From here the layer draws no sign-up step in this document. */
            FX_OFFICE_PRESS = 1;
            if (FX_ENTER_U) sessionStorage.setItem('bzEnterU', FX_ENTER_U);
            var nb5 = document.querySelector('#bzFxN');
            FX_ENTER_N = nb5 ? String(nb5.value || '') : '';
            if (FX_ENTER_N) sessionStorage.setItem('bzEnterN', FX_ENTER_N);
          } catch (eEU) {}
          var goOffice = function () {
            try {
              /* The app's own Enter office, called as a function. */
              if (fxEnterOffice()) { fxLoadWatch(FX_LOAD_MAX); return; }
              var t2 = el(pg.next);
              if (t2 && !t2.disabled) { fxPress(t2); fxWatch(t2); }
            } catch (eGo) {}
            fxLoadWatch(FX_LOAD_MAX);
          };
          /* One painted frame of the loading page before the app's own work begins. On his phone
             the app takes about two seconds before it yields, and a loading page created inside
             that same task was not painted until the task finished - the two dead seconds he saw. */
          try { requestAnimationFrame(function () { setTimeout(goOffice, 0); }); } catch (eFr) { goOffice(); }
          return;
        }
        var stNow = st2now();
        var pgNow = PN[stNow] || pg;
        var t = el(pgNow.next);
        if (t && !t.disabled) { fxPress(t); fxWatch(t); return; }
        /* 2178: the app's own Next is shut, so there is nothing to press. The layer's gate for this page has
           already passed - that is why this press ran at all - so the layer drives the same forward step the
           app's own control would: move the machine, then ask the app to paint the next page, exactly the way
           the arrow drives the back. Nothing is written that the member did not do: no consent record, no
           message-acknowledged mark. If the app refuses the paint the page stays where it is and the note
           under the button says what is still owed. */
        var okN = false;
        try { if (window.__bzOnbMove) window.__bzOnbMove(stNow + 1); } catch (eN1) {}
        try { if (window.__bzOnbPaint) okN = window.__bzOnbPaint(stNow + 1) !== false; } catch (eN2) {}
        if (!okN) { try { fxPn(stNow); } catch (eN3) {} }
      });
      fn.appendChild(mineN);
    }
    if (fk && pg.skip && !fk.querySelector('button[data-bz="mine"]')) {
      var kb = document.createElement('button');
      kb.type = 'button'; kb.setAttribute('data-bz', 'mine');
      kb.textContent = fxT('I don’t use an assistant yet');
      kb.addEventListener('click', function () {
        /* 2164: the skip link jumps to page 5. The app's paint guard refuses any jump of more than one step,
           so the press sets the flag that guard looks for - app on step 2, target 5, this flag - and asks
           the app to paint 5 in the same turn. The guard consumes the flag, so a second paint cannot ride
           it; if the paint still refuses, the flag is cleared and the page stays where it is. */
        try { window.__bzSkip65 = 1; } catch (e65a) {}
        var ok65 = false;
        try { if (window.__bzOnbMove) window.__bzOnbMove(5); } catch (e65b) {}
        try { if (window.__bzOnbPaint) ok65 = window.__bzOnbPaint(5) !== false; } catch (e65c) {}
        if (!ok65) { try { window.__bzSkip65 = 0; } catch (e65d) {} }
      });
      fk.appendChild(kb);
    }
    /* The one Next mirrors the app's own state: shut while the app's is shut. */
    if (mineN) {
      /* Step 5 needs all three: the username, the Botzaar name and a chosen avatar. The app's own
         gate knows the first two; the avatar is the layer's own condition. */
      /* 2178: the app's own Next belongs to the page its machine is on. After a back that is a later page,
         so it is shut on the page the member is looking at, and mirroring it made every page reached by
         back a page you could not leave forwards - measured on 2177: step 4 with the key copied, Next
         disabled, press it and the step stays 4. The layer's own gate for THIS page is the rule: it is
         the same condition the member has to satisfy to walk forward, so it decides, and the app's
         control only decides when the layer has no gate for the page. */
      var dis = fxPnGate(st) || (st === 5 && !fxAvPicked(box));
      if (dis !== mineN.disabled) mineN.disabled = dis;
      fxPin(mineN, dis ? P1_NEXTD : P1_NEXT);
    }
    /* Step 5 is where Enter office is pressed: the loading page is built here, while the member
       is still choosing, so the press only has to put it on screen. */
    if (st === 5) { try { fxLoadBuild(); } catch (eLB) {} }
    fxLayout(box, st);
    fxPnStyle(st, box);
    /* 2181: the layer's own skip label is refreshed from the translation table on every paint, so a language
       change cannot leave the English word behind, and the app's control is kept out of the foot if a later
       pass ever carries it back in. */
    try {
      var kbNow = fk ? fk.querySelector('button[data-bz="mine"]') : null;
      if (kbNow) {
        var wantK = fxT('I don’t use an assistant yet');
        if ((kbNow.textContent || '') !== wantK) kbNow.textContent = wantK;
      }
      if (realK) {
        if (realK.parentNode === fk) fk.removeChild(realK);
        fxPin(realK, 'display:none!important');
      }
    } catch (eK81) {}
  }

  /* Whether a boss avatar has really been chosen on step 5: the layer's own pick, the app's own
     flag, or a tile the app has marked as chosen. Never assumed from a default. */
  function fxAvPicked(box) {
    if (FX_PICK) return true;
    try { if (window.__bzAv) return true; } catch (eAP) {}
    var scope = box || document.getElementById('bzFxPn');
    if (!scope) return false;
    var ok = false;
    Array.prototype.forEach.call(scope.querySelectorAll('button'), function (n) {
      if (ok) return;
      var im = n.querySelector('img');
      var t = ((n.textContent || '') + ' ' + (im ? im.alt : '')).toLowerCase();
      if (!/boy|girl/.test(t)) return;
      if (/(^|\s)(on|sel|chosen|active)(\s|$)/.test(String(n.className || ''))) ok = true;
    });
    return ok;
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

  /* The five pages fit the viewport: neither the document nor the app's page under the layer is
     allowed to scroll while one of them is the page. */
  function fxNoScroll(on) {
    try {
      var h = document.documentElement, b = document.body;
      if (on) {
        h.style.setProperty('overflow', 'hidden', 'important');
        b.style.setProperty('overflow', 'hidden', 'important');
        h.style.setProperty('height', '100%', 'important');
        b.style.setProperty('height', '100%', 'important');
      } else {
        h.style.removeProperty('overflow'); b.style.removeProperty('overflow');
        h.style.removeProperty('height'); b.style.removeProperty('height');
      }
    } catch (e) {}
  }

  /* A button drawn in the lit green always carries black text. This sweeps the whole page, not
     just the layer's own screens, because it is a rule about the app's buttons. */
  function fxGreenText() {
    try {
      var nodes = document.querySelectorAll('button, a[role=button], [role=button]');
      for (var i = 0; i < nodes.length; i++) {
        var b = nodes[i];
        var cs = getComputedStyle(b);
        var bg = String(cs.backgroundColor || '');
        var m = bg.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
        if (!m) continue;
        var r = +m[1], g = +m[2], bl = +m[3];
        var lit = (Math.abs(r - 95) < 26 && Math.abs(g - 208) < 26 && Math.abs(bl - 196) < 26);
        if (!lit) continue;
        var t = String(cs.color || '').match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
        if (t) {
          var lum = (+t[1] * 0.3 + +t[2] * 0.59 + +t[3] * 0.11);
          if (lum > 90) {
            b.style.setProperty('color', '#04120f', 'important');
            b.style.setProperty('-webkit-text-fill-color', '#04120f', 'important');
            try {
              window.__bzGreenFixed = window.__bzGreenFixed || {};
              var lb = (b.textContent || '').trim().slice(0, 28) || b.getAttribute('aria-label') || b.id || '?';
              window.__bzGreenFixed[lb] = (window.__bzGreenFixed[lb] || 0) + 1;
            } catch (eG) {}
          }
        }
      }
    } catch (e) {}
  }

  /* Whether there is a session, from the app's own auth state - not from its step, its classes
     or its office. Signed out means page 1 is the page, whatever else the document says. */
  function fxAuthKnown() {
    try { return !!window.__bzAuthReady; } catch (e) { return false; }
  }
  function fxSessionUser() {
    try {
      var u = window.__bzAuthUser;
      if (u === undefined) return undefined;
      if (!u) return null;
      if (typeof u === 'string') return u ? u : null;
      if (u.uid !== undefined) return u.uid ? u : null;
      return u;
    } catch (e) { return undefined; }
  }

  function fxTick() {
    try {
      var st = fxStep();
      fxGreenText();
      fxNoScroll(st >= 1 && st <= 5);
      if (st !== 1 && FX1.press) fxSignDone();
      if (document.getElementById('bzFxS1') || document.getElementById('bzFxPn') || st >= 6) fxShellOff();
      if (FXLd.on && fxOfficeReady()) { fxLoadReveal(); }
      /* The office rebuilds its own page on the way in, which can take the loading page with it.
         The hold ends there too: a flag left behind would raise a loading page on his next visit. */
      if (!document.getElementById('bzLd2') && (FXLd.on || FX_ENTERING) && (window.__bzOnbStep || 0) >= 6) fxLoadEnd();
      var c = document.getElementById('bzFxChrome');
      var holdFlag = false;
      try { holdFlag = sessionStorage.getItem('bzS1Hold') === '1'; } catch (eHF) {}
      /* The office takes over the moment it is on screen: page 1 is not left sitting on top of
         it, and the handoff flags go with it. The app says so in its own body class as well as in
         its step, and the class is the earlier of the two. */
      /* The session is the one fact page 1 stands on. */
      var sess = fxSession();
      var signedOut = (sess === false);
      var signedIn = (sess === true);
      /* A session is alive: page 1 is not on the page at all, and nothing the app's route, step or
         body classes say can put it back - a tap on the profile paints the app's own sheet, not
         the sign-in page. */
      if (signedIn) {
        if (document.getElementById('bzFxS1')) { try { fxS1Off(); } catch (eS1b) {} }
        try { sessionStorage.removeItem('bzS1Hold'); } catch (eO2) {}
        holdFlag = false;
        FX1.press = null;
      }
      var officeUp = signedIn && (st >= 6 || (function () {
        try { return /\b(bzOk|bzMem)\b/.test(String(document.body.className || '')); } catch (eO) { return false; }
      })());
      if (officeUp) {
        if (document.getElementById('bzFxS1')) fxS1Off();
        try { sessionStorage.removeItem('bzS1Hold'); } catch (eO3) {}
        holdFlag = false;
      }
      /* Signed out: page 1 is the page, fully drawn, and nothing the app says changes that. */
      if (signedOut) holdFlag = holdFlag || true;
      /* In the handoff the step is not known yet: page 1 is the page until it is - and never
         while a session is alive. */
      if (!signedIn && (signedOut || st === 1 || (st === 0 && holdFlag))) {
        /* Step 1 is the File's own page, drawn as the File draws it, with the app's real form
           inside it. Nothing of the layer's writes into or presses that form. */
        if (host && host.style.display !== 'none') host.style.display = 'none';
        if (FX.need) FX.need.style.display = 'none';
        if (FX.robot) FX.robot.style.display = 'none';
        fxQuietCss(true);
        var c1 = document.getElementById('bzFxChrome');
        if (c1 && c1.parentNode) c1.parentNode.removeChild(c1);
        /* Page 1 is drawn only when the app's own Google control is there to put in it, so the
           page a sign-out lands on is the page a fresh visit lands on. Until then the app's own
           sign-in page is the page. */
        FX3copied = 0;
        var s1b = document.getElementById('bzFxS1');
        var gsi = fxGsiNode();
        if (s1b) {
          var gsl = s1b.querySelector('#bzFxGSlot');
          if (!(gsl && gsl.querySelector('button,div,iframe,a')) && gsi) {
            try { fxS1Restore(); if (s1b.parentNode) s1b.parentNode.removeChild(s1b); } catch (eR) {}
            s1b = null;
          }
        }
        /* Page 1 owns its controls, so it does not wait on the app's Google node at all: it is
           drawn the moment the app is on its sign-in page, which is what a sign-out lands on. */
        FX1.wait = 0;
        /* The app's own boot screen is behind the layer's page, never over it. */
        ['gLoad', 'bzBootMsg', 'bzLd'].forEach(function (id) {
          var n = el(id);
          if (n && n.style.getPropertyValue('display') !== 'none') { try { n.style.setProperty('display', 'none', 'important'); } catch (eL) {} }
        });
        fxS1On();
        /* Page 1 is the page through the handoff: held on screen, not merely left in the
           document, whatever is switched off around the sign-in. */
        try {
          var b1 = document.getElementById('bzFxS1');
          if (b1) {
            b1.style.setProperty('visibility', 'visible', 'important');
            b1.style.setProperty('display', 'block', 'important');
            b1.style.setProperty('opacity', '1', 'important');
          }
        } catch (eBV) {}
        fxS1Keep();
        return;
      }
      /* The page-1 hold. The member presses Sign in on page 1, the app signs them in and then
         has nothing of its own to show for a moment. If page 1 came down at that point the screen
         was empty for that moment - hundreds of frames of nothing on a real phone. So page 1
         stays painted until the page after it is really painted: the layer's own page for the
         step the app has reached, with its form and its foot on screen. Nothing else waits on
         this; the rest of the pass runs either way. */
      var holdS1 = signedIn ? null : document.getElementById('bzFxS1');
      if (holdS1) {
        var nextUp = false;
        if (st >= 2 && st <= 5) {
          var pbh = document.getElementById('bzFxPn');
          nextUp = !!(pbh && pbh.getAttribute('data-step') === String(st) &&
            pbh.querySelector('#bzFxInner') && pbh.querySelector('#fxNext>button[data-bz="mine"]') &&
            pbh.getBoundingClientRect().height > 100);
        } else if (st >= 6) nextUp = true;
        /* Page 1 is only taken down once the next page has been up for a whole pass: the app
           rebuilds its sheet as the step settles, and removing page 1 on the first sight of the
           next page is what left one frame with nothing on it. */
        if (nextUp) fxS1Up = (fxS1Up || 0) + 1; else fxS1Up = 0;
        if (nextUp && fxS1Up < 2) nextUp = false;
        if (!nextUp) {
          /* Keep page 1 as it is and still build what comes next underneath it. */
          try {
            /* Whatever is switched off around the sign-in, page 1 is the page: it is held on
               screen, not merely left in the document. */
            holdS1.style.setProperty('visibility', 'visible', 'important');
            holdS1.style.setProperty('display', 'block', 'important');
            holdS1.style.setProperty('opacity', '1', 'important');
          } catch (eH) {}
          fxS1Hold = 1;
        }
        /* The flag is kept until the office is reached: the app can reload after the sign-in, and
           the new document needs it to draw page 1 on its first frame. */
        if (st >= 6) { try { sessionStorage.removeItem('bzS1Hold'); } catch (eC2) {} }
      }
      if (fxS1Hold) fxS1Hold = 0; else fxS1Off();
      /* The page for steps 2 to 5 stays up while the member is on that step: it is only taken
         down when the step changes. Rebuilding it every tick would restart the robot's own
         animation before it could ever run. */
      /* 2145: a live office is never covered by a sign-up step, whatever number the app reports. */
      if (FX_OFFICE_PRESS && document.getElementById('bzFxPn')) { try { fxPnOff(); } catch (eP45) {} }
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
      fxGreenText();
      var c2 = document.getElementById('bzFxChrome');
      if (c2 && c2.parentNode) c2.parentNode.removeChild(c2);
      fxNeed(st);
    } catch (e) {}
  }

  /* The app's own onboarding pages are hidden from the layer's first frame, not from the frame
     after it: the moment the app paints its own step 2 there is no gap in which the old page can
     show through. The layer's own page is what the member sees; the app's copy stays behind it. */
  function fxPreHide() {
    try {
      if (document.getElementById('bzFxPre')) return;
      var st = document.createElement('style');
      st.id = 'bzFxPre';
      /* Opacity, never visibility: the layer reads the app's own DOM to know which step it is on,
         and a hidden element would read as absent. */
      st.textContent = '#xGate,#xSet,#gS1,#gS2,#bzS2,#bz5,#xAs,#gCons{opacity:0!important;' +
        'pointer-events:none!important}' +
        /* anything the layer carries into its own page is shown there: the hide above is only
           about the app's copies, which stay behind the layer's page. */
        '#bzFxPn #xGate,#bzFxPn #xSet,#bzFxPn #gS1,#bzFxPn #gS2,#bzFxPn #bzS2,#bzFxPn #bz5,#bzFxPn #xAs,#bzFxPn #gCons' +
        '{opacity:1!important;pointer-events:auto!important}';
      (document.head || document.documentElement).appendChild(st);
    } catch (e) {}
  }

  /* The handoff screen. The app reloads after the sign-in and its new document paints nothing
     until its own scripts have booted - on a real phone that is a second and a half of empty
     screen. This draws the page's own frame at the document's first moment - the wordmark and
     the five step bars on the File's background - and takes itself away the instant a real page
     is on screen. */
  function fxShell() {
    try {
      if (document.getElementById('bzFxShell') || document.getElementById('bzFxS1') || document.getElementById('bzFxPn')) return;
      var d = document.createElement('div');
      d.id = 'bzFxShell';
      d.setAttribute('style', 'position:fixed!important;left:0!important;top:0!important;right:0!important;bottom:0!important;' +
        'z-index:2147483000!important;background:#0b0f1a!important;overflow:hidden!important;' +
        'font-family:Inter,system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif!important');
      d.innerHTML = '<div style="position:absolute;left:18px;right:18px;top:16px;display:flex;justify-content:flex-end">' +
          '<span style="font-size:11px;letter-spacing:.16em;font-weight:700;color:#e8ecf4">BOTZAAR</span></div>' +
        '<div style="position:absolute;left:18px;right:18px;top:64px;display:flex;gap:5px">' +
          '<i style="flex:1;height:3px;border-radius:2px;background:#1d2740"></i>'.repeat(5) + '</div>';
      (document.body || document.documentElement).appendChild(d);
    } catch (eS) {}
  }
  /* Page 1 is held on screen frame by frame through the handoff: the app switches things off
     around the sign-in, and a pass every 180ms is too slow - the screen would be empty for a
     dozen frames before the next pass put it back. This watches the page itself. */
  var fxS1Raf = 0;
  function fxS1Keep() {
    if (fxS1Raf) return;
    var step = function () {
      fxS1Raf = 0;
      var b = document.getElementById('bzFxS1');
      if (!b) return;
      var hold = false;
      try { hold = sessionStorage.getItem('bzS1Hold') === '1'; } catch (e) {}
      if (!hold) return;
      try {
        var cs = getComputedStyle(b);
        if (cs.visibility !== 'visible') b.style.setProperty('visibility', 'visible', 'important');
        if (cs.display !== 'block') b.style.setProperty('display', 'block', 'important');
        if (+cs.opacity < 0.99) b.style.setProperty('opacity', '1', 'important');
      } catch (e2) {}
      fxS1Raf = requestAnimationFrame(step);
    };
    fxS1Raf = requestAnimationFrame(step);
  }

  function fxShellOff() {
    var d = document.getElementById('bzFxShell');
    if (d && d.parentNode) { try { d.parentNode.removeChild(d); } catch (e) {} }
  }

  /* The layer's loading screen for the office. Pressing Enter office used to hand the member
     straight to the app's own office while it was still being drawn; this covers that moment and
     goes the instant the office is really ready - never after it. */
  var FXLd = { on: 0, t: 0, iv: 0, watch: 0, max: 0 };
  /* His loading page and only his: the app's own loader markup - robot, wordmark, the fill that
     keeps step with the office being built - is copied out of #bzLd the instant Enter office is
     pressed, with the app's own rules for it, and carries a live line under the wordmark. No
     splash of ours exists any more. */
  /* The loading page is built while the member is still choosing on step 5, and its markup is kept
     off the page. At the press it is one appendChild, so the frame after the tap is the loading
     page itself: the app's own two seconds of work cannot hold it back. */
  function fxLoadBuild() {
    try {
      if (FXLd.node) return FXLd.node;
      var src = document.getElementById('bzLd');
      if (!src || !src.innerHTML) return null;
      var d = document.createElement('div');
      d.id = 'bzLd2';
      d.setAttribute('style', 'position:fixed;inset:0;z-index:2147483646;background:#0b0e17;display:flex;' +
        'pointer-events:none;font-family:Inter,system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;color:#e8ecf4');
      d.innerHTML = src.innerHTML;
      var css = '';
      for (var i = 0; i < document.styleSheets.length; i++) {
        var rules = null;
        try { rules = document.styleSheets[i].cssRules; } catch (eS) { continue; }
        for (var j = 0; j < rules.length; j++) {
          var ru = rules[j];
          if (!ru || !ru.selectorText || ru.selectorText.indexOf('#bzLd') < 0) continue;
          if (ru.selectorText.indexOf('#bzLdEarlyT') >= 0) continue;
          /* The layer's own suppression of the app loader (#bzLd#bzLd, html.bzBoot ..., .bzLdOff)
             must not travel with the copy: it exists to hide the app's loader behind the panel. */
          if (/#bzLd#bzLd|bzLdOff|bzBoot|bzHold/.test(ru.selectorText)) continue;
          css += ru.cssText.replace(/#bzLd/g, '#bzLd2') + '\n';
        }
      }
      if (css && !document.getElementById('bzLd2css')) { var st = document.createElement('style'); st.id = 'bzLd2css'; st.textContent = css; (document.head || document.documentElement).appendChild(st); }
      FXLd.node = d;
      return d;
    } catch (eB) { return null; }
  }
  function fxLoadOn(txt) {
    try {
      var d = document.getElementById('bzLd2');
      if (d) { FXLd.on = 1; return; }
      d = fxLoadBuild();
      if (!d) return;
      var _newRun = false; try { _newRun = !!(window.__bzLdNewRun && window.__bzLdNewRun()); } catch (eF9) {}
      (document.body || document.documentElement).appendChild(d);
      /* 2120: the clone starts empty only when this is a new run - the previous one finished, or nothing has
         been on screen for a while. Taking over from a loader that is still climbing continues that climb.
         The old test ("nothing else on screen") was true for a moment at the handover and reset it, which is
         the 82 -> 20 drain the verifier measured. */
      try { if (window.__bzLdReset && _newRun) window.__bzLdReset(); } catch (eF0) {}
      /* 2120: and paint it in this frame, so the clone first drawn frame is the value it inherits, not the
         stale clip copied out of #bzLd. */
      try { if (window.__bzLdSync) window.__bzLdSync(); } catch (eF1) {}
      FXLd.on = 1; FXLd.t = Date.now();
      /* The live line: the same stages the app reports, read from the app's own state. */
      var say = function (line) {
        try {
          var t = d.querySelector('#bzLdT, .ms, .ldT');
          /* 2115: the animated dots are the only dots on this line, so the trailing ellipsis the app
             hands in is stripped here - the one writer every stage of this loader goes through. */
          var _l2 = String(line == null ? '' : line).replace(/[\u2026.\s]+$/, '');
          /* 2117: never leave the line blank or holding dots alone - the words already there stay. */
          if (t && _l2 && t.textContent !== _l2) t.textContent = _l2;
        } catch (eT) {}
      };
      say(txt || 'Opening your office\u2026');
      if (FXLd.iv) clearInterval(FXLd.iv);
      FXLd.iv = setInterval(function () {
        try {
          /* The office can rebuild its own page and take the loading page with it: the hold ends
             there too, so no flag is left behind for the next visit. */
          if (!document.getElementById('bzLd2')) { clearInterval(FXLd.iv); FXLd.iv = 0; fxLoadEnd(); return; }
          var dash = document.getElementById('dash');
          var mapCv = dash && dash.querySelector('canvas');
          var line = 'Opening your office\u2026';
          if (dash && dash.getBoundingClientRect().height > 40) line = mapCv ? 'Loading the map\u2026' : 'Loading the office\u2026';
          if (mapCv && mapCv.width) line = 'Opening your office\u2026';
          say(line);
        } catch (eV) {}
      }, 500);
    } catch (e) {}
  }
  function fxLoadOff() {
    try { if (FXLd.iv) { clearInterval(FXLd.iv); FXLd.iv = 0; } } catch (eI) {}
    /* 2118: the clone's fill lands on 100 before the clone leaves, not on a rect that is already gone. */
    var _fin = 0; try { if (window.__bzLdFinish) { window.__bzLdFinish(); _fin = 1; } } catch (eF1) {}
    var _rm = function () { ['bzLd2', 'bzLd2css'].forEach(function (id) { var e = document.getElementById(id); if (e && e.parentNode) { try { e.parentNode.removeChild(e); } catch (e2) {} } }); };
    if (_fin) { var _n = document.getElementById('bzLd2'); setTimeout(function () { try { if (_n && document.getElementById('bzLd2') !== _n) return; } catch (e3) {} _rm(); }, 140); } else { _rm(); }
    FXLd.on = 0;
    /* It is built again for the next press, off the page, so that press is instant too. */
    FXLd.node = null;
  }
  /* Ready means the app says it is past onboarding, nothing on the page is still loading, and it
     has had a moment to settle - the office is shown once, whole. */
  function fxOfficeReady() {
    try {
      if ((window.__bzOnbStep || 0) < 6) return false;
      /* The office itself has to be drawn, not only announced by the app's step. */
      var dash = document.getElementById('dash');
      if (!dash || dash.getBoundingClientRect().height < 40) return false;
      var waited = Date.now() - (FXLd.t || 0);
      if (waited < 250) return false;
      /* The profile: the name the member gave the office is on the office. Waited for a few
         seconds at most, so an office that never prints it cannot hold the loading page. */
      var nm = FX_ENTER_N || '';
      if (nm && waited < 6000) {
        var txt = '';
        try { txt = String((document.body && document.body.innerText) || ''); } catch (eT) {}
        if (txt.indexOf(nm) < 0) return false;
      }
      /* Images still arriving hold it for four seconds at most. */
      if (waited < 4000) {
        var im = document.images;
        for (var i = 0; i < im.length; i++) { if (!im[i].complete) return false; }
      }
      return true;
    } catch (e) { return false; }
  }

  function fxStart() {
    if (window.__bzFxOn) return;
    window.__bzFxOn = 1;
    fxShell();
    fxPreHide();
    document.addEventListener('pointerup', function (ev) {
      if (FX_FWD) return;
      var t = ev.target;
      while (t && t !== document.body && !/^(BUTTON|A)$/.test(t.tagName)) t = t.parentElement;
      fxWatch(t);
    }, true);
    setInterval(fxTick, 180);
    /* A step change is acted on at once rather than up to a tick later: the observer runs the same
       pass the app's own paint triggers, so the layer is never behind the app by a frame. */
    try {
      var mo = new MutationObserver(function () { if (!FX_BUSY) { FX_BUSY = 1; try { fxTick(); } finally { FX_BUSY = 0; } } });
      mo.observe(document.body, { attributes: true, attributeFilter: ['class', 'style'], childList: true });
      var host = document.getElementById('app') || document.body;
      if (host && host !== document.body) mo.observe(host, { attributes: true, childList: true, subtree: false });
    } catch (eM) {}
    /* In the handoff the new document draws page 1 at its first frame, not after the app's own
       scripts have booted. */
    try {
      /* The flag carries a press that is still happening. A stale one, from a page the member
         left long ago, must never put the loading page up on a later visit. */
      var held = false;
      var hv = parseInt(sessionStorage.getItem('bzOfficeHold') || '0', 10) || 0;
      held = hv > 0 && (Date.now() - hv) < 25000;
      if (held) fxLoadOn('Opening your office\u2026');
      var eu = sessionStorage.getItem('bzEnterU');
      if (eu) { FX_ENTER = 1; FX_ENTER_U = eu; }
      var en = sessionStorage.getItem('bzEnterN');
      if (en) FX_ENTER_N = en;
      /* A document that opened straight into the loading page is watched the same way: the office
         comes up, or the page refreshes itself, or the panel comes back with the username in it. */
      if (held) setTimeout(function () { try { fxLoadWatch(FX_LOAD_MAX2); } catch (eHW) {} }, 60);
    } catch (eOH3) {}
    try {
      window.__bzEarly1 = 'flag=' + (sessionStorage.getItem('bzS1Hold') || '-') + ' body=' + (!!document.body);
      if (sessionStorage.getItem('bzS1Hold') === '1') { fxS1On(); window.__bzEarly1 += ' drew=' + (!!document.getElementById('bzFxS1')); }
    } catch (eH1) { window.__bzEarly1 = 'ERR:' + String(eH1).slice(0, 160); }
    fxTick();
  }
  var FX_BUSY = 0;
  var fxS1Hold = 0;
  var fxS1Up = 0;

  if (document.body) fxStart(); else setTimeout(fxStart, 60);

/* 2129: Arabic for the office, with no control of its own. The language is chosen where he put it -
   the sign-up's first page, or the list that already sits in Settings - and both write the one
   store, bz2lang. This module reads that store, keeps the app's own translation engine in step with
   it, turns the office round, and sets every Arabic run in Cairo, the face the app already embeds.
   Nothing is added to the office header. */
  /* 2149: the app's own dictionary is the single writer every step's words go through, and it is missing
     the strings the sign-up layer draws - 'Generate again' and 'Copy the key' among them. fxT() falls
     back to English for a missing key, the app's own pass paints Arabic from its table, and the two
     alternate: the step-4 buttons he filmed shaking. The missing words are merged into the app's
     dictionary here, in a live block, so both writers produce the same Arabic. The module that used to
     carry this table is switched off (AR29_ON) and stays off - nothing here touches the office. */
  /* 2152: the chosen boss shows as chosen. The approved rule for the step-5 cards - the teal border, the
     inset ring and the check in the corner - was written into the CSS string inside the Arabic-office
     module, and that module is switched off, so the string is never injected and a tap changes nothing
     on screen. The same three rules are injected here, live, scoped to the layer's own step-5 panel.
     Measured before this: #xFb carries class "xfg on" after the tap and its border stays rgb(34,48,80). */
  (function () {
    if (document.getElementById('bzSel2152')) return;
    try {
      var st = document.createElement('style');
      st.id = 'bzSel2152';
      st.textContent = '#bzFxPn .xfg.on{border-color:#2ee6c8!important;box-shadow:inset 0 0 0 1px #2ee6c8!important;position:relative!important}' +
        '#bzFxPn .xfg.on img{opacity:1!important}' +
        '#bzFxPn .xfg.on::after{content:""!important;position:absolute!important;top:6px!important;inset-inline-end:6px!important;width:20px!important;height:20px!important;border-radius:50%!important;' +
        'background:#2ee6c8 url("data:image/svg+xml;utf8,<svg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 24 24\'><path d=\'M5 13l4 4 10-10\' fill=\'none\' stroke=\'%23061212\' stroke-width=\'3.2\' stroke-linecap=\'round\' stroke-linejoin=\'round\'/></svg>") center/14px 14px no-repeat!important;pointer-events:none!important}';
      (document.head || document.documentElement).appendChild(st);
    } catch (e) {}
  })();

  /* 2156: the layer's sign-out is a DIV with cursor:pointer and no role or tabindex, so a keyboard or
     screen-reader member cannot reach it, and its click handler picks the first matching node in the
     document - #acBtn, a display:none legacy button - so a tap did nothing. Measured on the served build:
     exactly two candidates, acBtn (display:none) first and bzSetOut second, both 0x0 while the settings
     section is closed. The node is replaced by a real button with one handler of its own: it prefers a
     candidate that is actually on screen, and when there is none it calls the app's own __bzOutThenReload.
     The old node is replaced rather than added to, so the builder's listener goes with it and no second
     sign-out can fire; a 1500ms guard covers the one tick where the builder could re-attach. This block
     sits directly after the boss-mark block and directly before the dictionary block, in the stretch of
     the file the dictionary itself proves executes - the tail of this file does not run. */
  (function () {
    if (window.__bzSoBtn2156) return;
    window.__bzSoBtn2156 = 1;
    var last = 0;
    function go() {
      var t = Date.now();
      if (t - last < 1500) return;
      last = t;
      var pick = null;
      Array.prototype.forEach.call(document.querySelectorAll('button,a,[role=button]'), function (n) {
        if (pick || n.id === 'bzFxSignOut') return;
        if (!/^(sign out|تسجيل الخروج)$/i.test((n.textContent || '').trim())) return;
        var r = n.getBoundingClientRect();
        if (r.width > 0 && r.height > 0) pick = n;
      });
      if (pick) { window.__bzSoPath = 'visible'; try { pick.click(); } catch (e) {} return; }
      if (typeof window.__bzOutThenReload === 'function') { window.__bzSoPath = 'reload'; try { window.__bzOutThenReload(); } catch (e) {} return; }
      var st = document.getElementById('bzSetOut');
      if (st) { window.__bzSoPath = 'settings'; try { st.click(); } catch (e) {} }
    }
    function up() {
      var el = document.getElementById('bzFxSignOut');
      if (!el || el.getAttribute('data-bzso') === '1') return;
      var b = document.createElement('button');
      b.id = 'bzFxSignOut';
      b.type = 'button';
      b.setAttribute('data-bzso', '1');
      b.setAttribute('role', 'button');
      b.setAttribute('tabindex', '0');
      b.setAttribute('aria-label', 'تسجيل الخروج');
      b.textContent = (el.textContent || '').trim();
      b.style.cssText = (el.getAttribute('style') || '') +
        ';background:none;border:0;padding:0;margin:0;font:inherit;font-size:9px;letter-spacing:.14em;font-weight:700;color:#8fa0c8;cursor:pointer;pointer-events:auto';
      b.addEventListener('click', go);
      b.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') { e.preventDefault(); go(); }
      });
      try { el.parentNode.replaceChild(b, el); } catch (e) {}
    }
    up();
    setInterval(up, 400);
  })();

  (function () {
    if (window.__bzDict2149) return;
    window.__bzDict2149 = 1;
    var ARX2149 = {
    'Pick the agent that runs your office.': 'اختر الأداة التي تدير مكتبك.',
    'works with API': 'يعمل عبر API',
    'soon': 'قريبًا',
    'Copy message for my AI agent': 'انسخ الرسالة لوكيلي الذكي',
    'Generate API key': 'أنشئ مفتاح API',
    'Generate again': 'أنشئ مفتاحًا آخر',
    'Copy the key': 'انسخ المفتاح',
    '3 to 20 letters only.': '٣ إلى ٢٠ حرفًا فقط.',
    'Enter office': 'ادخل المكتب',
    'Sign out': 'تسجيل الخروج',
    'STEP': 'الخطوة',
    'Next': 'التالي',
    'Back': 'رجوع',
    'I don\u2019t use an assistant yet': 'لا أستخدم مساعدًا بعد',
    'Name your office.': 'سمِّ مكتبك.',
    'Your API key.': 'مفتاح API الخاص بك.',
    'Copy this message.': 'انسخ هذه الرسالة.',
    'Make the key your agent uses to reach this office.': 'أنشئ المفتاح الذي يستخدمه وكيلك للوصول إلى هذا المكتب.',
    'Pick your username, the name people see, and your boss.': 'اختر اسم المستخدم، والاسم الذي يراه الناس، ورئيسك.',
    'Send it to your AI agent, then press Next.': 'أرسلها إلى وكيلك الذكي، ثم اضغط التالي.',
    'Choose your AI assistant.': 'اختر مساعدك الذكي.',
    };
    function feed() {
      try {
        var D = window.__bzI18N && window.__bzI18N.D && window.__bzI18N.D.ar;
        if (!D) return false;
        for (var k in ARX2149) {
          if (Object.prototype.hasOwnProperty.call(ARX2149, k) && D[k] === undefined) D[k] = ARX2149[k];
        }
        return true;
      } catch (e) { return false; }
    }
    if (!feed()) {
      var n49 = 0;
      var iv49 = setInterval(function () { if (feed() || ++n49 > 60) { clearInterval(iv49); } }, 250);
    }
  })();

(function () {
  if (window.__bzAr29) return;
  window.__bzAr29 = 1;

  var ARRX = /[\u0600-\u06FF]/;

  /* 2131: the office strings the app's dictionary never got for the other nine. Six rows each, the
     same six in every language - measured on the live dictionary, not guessed. Arabic already has
     all six through ARX below, so Arabic is untouched here. */
  var OFFICE9 = {
    it: { 'No update yet': 'Nessun aggiornamento', 'No assistant connected yet': 'Nessun assistente collegato',
          'Connect your assistant': 'Collega il tuo assistente', 'API online': 'API online',
          'Office not connected': 'Ufficio non collegato' },
    fr: { 'No update yet': 'Aucune mise à jour', 'No assistant connected yet': "Aucun assistant connecté pour l'instant",
          'Connect your assistant': 'Connectez votre assistant', 'API online': 'API en ligne',
          'Office not connected': 'Bureau non connecté' },
    zh: { 'No update yet': '暂无更新', 'No assistant connected yet': '尚未连接助手',
          'Connect your assistant': '连接你的助手', 'API online': 'API 在线',
          'Office not connected': '办公室未连接' },
    ko: { 'No update yet': '아직 업데이트 없음', 'No assistant connected yet': '아직 연결된 어시스턴트가 없습니다',
          'Connect your assistant': '어시스턴트 연결하기', 'API online': 'API 온라인',
          'Office not connected': '사무실이 연결되지 않았습니다' },
    hi: { 'No update yet': 'अभी कोई अपडेट नहीं', 'No assistant connected yet': 'अभी कोई असिस्टेंट जुड़ा नहीं है',
          'Connect your assistant': 'अपना असिस्टेंट जोड़ें', 'API online': 'API ऑनलाइन',
          'Office not connected': 'ऑफ़िस जुड़ा नहीं है' },
    ru: { 'No update yet': 'Обновлений пока нет', 'No assistant connected yet': 'Ассистент пока не подключён',
          'Connect your assistant': 'Подключите ассистента', 'API online': 'API онлайн',
          'Office not connected': 'Офис не подключён' },
    pt: { 'No update yet': 'Nenhuma atualização ainda', 'No assistant connected yet': 'Nenhum assistente conectado ainda',
          'Connect your assistant': 'Conecte seu assistente', 'API online': 'API online',
          'Office not connected': 'Escritório não conectado' },
    es: { 'No update yet': 'Aún sin novedades', 'No assistant connected yet': 'Aún no hay asistente conectado',
          'Connect your assistant': 'Conecta tu asistente', 'API online': 'API en línea',
          'Office not connected': 'Oficina no conectada' }
  };
  function extend() {
    try {
      var D = window.__bzI18N && window.__bzI18N.D;
      if (!D) return;
      for (var l in OFFICE9) {
        if (!D[l]) continue;
        for (var k in OFFICE9[l]) if (D[l][k] === undefined) D[l][k] = OFFICE9[l][k];
      }
    } catch (e) {}
  }

  function L() { try { var v = localStorage.getItem('bz2lang'); if (v) return v; } catch (e) {} return 'en'; }
  function save(c) { try { localStorage.setItem('bz2lang', c); } catch (e) {} }

  /* Cairo: the same bytes the sign-up layer already embeds, weight 400 to 800, put in the document
     once so Arabic on any screen can use it. No new font, no new weight, nothing fetched. */
  function face() {
    if (document.getElementById('bzCairoFace')) return;
    try {
      if (typeof FX_CAIRO !== 'string' || !FX_CAIRO) return;
      var s = document.createElement('style');
      s.id = 'bzCairoFace';
      s.textContent = '@font-face{font-family:Cairo;font-style:normal;font-weight:400 800;' +
        'font-display:swap;src:url(' + FX_CAIRO + ') format("woff2")}';
      (document.head || document.documentElement).appendChild(s);
    } catch (e) {}
  }

  /* Two strings the engine already translates, in wording that reads wrong in the office: the
     heading loses its "Headquarter" and the pill mixes scripts. Same dictionary, better words. */
  function words() {
    try {
      var D = window.__bzI18N && window.__bzI18N.D && window.__bzI18N.D.ar;
      if (!D) return;
      D['Headquarter (HQ)'] = 'المقر الرئيسي';
      D['Headquarter'] = 'المقر';
      D['Waiting for Instinct'] = 'بانتظار المساعد';
    } catch (e) {}
  }

  var CSS = 'html[data-bzhqrtl] #dash{direction:rtl}' +
    'html[data-bzhqrtl] #dash header.top{direction:rtl}' +
    'html[data-bzhqrtl] #dash .brand{direction:ltr}' +
    'html[data-bzhqrtl] #dash #cntRow{direction:rtl}' +
    'html[data-bzhqrtl] #dash .cnt,html[data-bzhqrtl] #dash .pi-g{direction:rtl;text-align:right}' +
    'html[data-bzhqrtl] #dash .emp,html[data-bzhqrtl] #dash .erow{direction:rtl;text-align:right}' +
    'html[data-bzhqrtl] #dash h3,html[data-bzhqrtl] #dash h4,html[data-bzhqrtl] #dash .sec{direction:rtl;text-align:right}' +
    'html[data-bzhqrtl] #dash .tabs,html[data-bzhqrtl] #dash nav{direction:rtl}' +
    /* Cairo sits taller than the fallback: give the Arabic runs the room they need so nothing clips */
    '[data-bzcairo]{line-height:1.45}' +
    /* his frame, 27 Dec: the heading centred under the wordmark, and each counter a centred pair
       with the same spacing in all three - deliberate alignment, not what the English left behind */
    'html[data-bzhqrtl] #dash .brand{display:flex!important;flex-direction:column!important;'
    +'align-items:center!important;justify-content:center!important;text-align:center!important}' +
    'html[data-bzhqrtl] #dash .brand small{display:block!important;text-align:center!important;'
    +'width:100%!important;margin:2px 0 0!important}' +
    'html[data-bzhqrtl] #dash #cntRow .cnt{display:flex!important;flex-direction:column!important;'
    +'align-items:center!important;justify-content:center!important;gap:6px!important;'
    +'text-align:center!important;min-height:78px!important;box-sizing:border-box!important}' +
    'html[data-bzhqrtl] #dash #cntRow .cnt b,html[data-bzhqrtl] #dash #cntRow .cnt span{'
    +'display:block!important;text-align:center!important;line-height:1.2!important;width:100%!important}' +
    'html[data-bzhqrtl] #dash .erow,html[data-bzhqrtl] #dash .emp{text-align:right!important}' +
    /* step 5: the Boss cards are .xfg now, and the old .bossfig.on ring no longer matches them,
       so a tap changed nothing on screen. Same ring, same image reveal, on the classes in use. */
    '#xGate .xfg.on,#bz5 .xfg.on,#bzFxPn .xfg.on{border-color:#2ee6c8!important;'
    +'box-shadow:inset 0 0 0 1px #2ee6c8!important}' +
    '#xGate .xfg.on img,#bz5 .xfg.on img,#bzFxPn .xfg.on img{opacity:1!important}' +
    /* the pick shows a check in the card's corner, and the hint goes once something is picked */
    '#xGate .xfg.on,#bz5 .xfg.on,#bzFxPn .xfg.on{position:relative!important}' +
    '#xGate .xfg.on::after,#bz5 .xfg.on::after,#bzFxPn .xfg.on::after{'
    +'content:""!important;position:absolute!important;top:6px!important;inset-inline-end:6px!important;'
    +'width:20px!important;height:20px!important;border-radius:50%!important;'
    +'background:#2ee6c8 url("data:image/svg+xml;utf8,<svg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 24 24\'><path d=\'M5 13l4 4 10-10\' fill=\'none\' stroke=\'%23061212\' stroke-width=\'3.2\' stroke-linecap=\'round\' stroke-linejoin=\'round\'/></svg>") center/14px 14px no-repeat!important;'
    +'pointer-events:none!important}' +
    /* the Enter office button must not look ready while the step is not complete */
    '#xGate #xGb.bz5off,#xGate #xGb.bzOff,#bz5 #xGb.bz5off,#bz5 #xGb.bzOff{'
    +'background:rgba(255,255,255,0.04)!important;border:1px solid rgba(255,255,255,0.12)!important;'
    +'color:#9aa4bd!important;box-shadow:none!important}' +
    /* the connection message is English in every language: it reads left to right, keeps its
       padding, and grows to its own text instead of being cut */
    '#bzFxPn #p3m>div,#bzStepsV2 .msg,#bz5 .msg,#bz5 [data-msgbox]{direction:ltr!important;'
    +'text-align:left!important;unicode-bidi:plaintext!important;padding:10px 12px!important;'
    +'box-sizing:border-box!important;overflow-wrap:anywhere!important;height:auto!important;'
    +'max-height:none!important;overflow:visible!important}' +
    '#bzFxPn #p3m{height:auto!important}'
    /* 2132: every button's label is centred, on every screen and in every language. The selectors
       carry an id wherever the app's own rules do, so none of them overrides this, and nothing but
       the label's alignment changes. */
    +'button,#bzFxPn button,#xGate button,#bz5 button,#dash button,#pp button,#bzStepsV2 button{'
    +'text-align:center!important;justify-content:center!important}'
    /* 2132: the staff row keeps its name and its avatar together as one unit - name first, its
       avatar immediately after it, and the status line pushed to the far end of the row. */
    +'#dIn .t1,#dash .task.av .t1{justify-content:flex-start!important;gap:6px!important}'
    +'#dIn .t1 .pct,#dash .task.av .t1 .pct{margin-inline-start:auto!important}'
    +'#dIn .t1 canvas,#dash .task.av .t1 canvas{flex:none!important;width:33px!important;height:33px!important}'
    /* 2134: the avatar sits immediately to the RIGHT of the name in both languages. English already
       reads name-then-avatar left to right; Arabic is mirrored, so the avatar is put first there and
       the status line stays at the far end of the row. */
    +'html[dir=rtl] #dIn .t1 canvas,html[dir=rtl] #dash .task.av .t1 canvas{order:0!important}'
    +'html[dir=rtl] #dIn .t1 .who,html[dir=rtl] #dash .task.av .t1 .who{order:1!important}'
    +'html[dir=rtl] #dIn .t1 .pct,html[dir=rtl] #dash .task.av .t1 .pct{order:2!important}'

  /* 2134: two strings on the steps were still English in Arabic - the scroll hint above Next, and the
     section label beside the Arabic one. They are translated here, into the app's own dictionary so its
     translation pass keeps them, and the label is aligned with its Arabic sibling. The step-3 message body
     is not touched: it stays English in every language, as he ruled. */
  (function(){try{
    var MAP={'More below':'المزيد بالأسفل','API tools':'أدوات API','API TOOLS':'أدوات API'};
    function ar(){try{return String(document.documentElement.lang||'').slice(0,2)==='ar';}catch(e){return false;}}
    function dict(){
      try{
        var D=window.__bzI18N&&window.__bzI18N.D;
        if(D&&D.ar){D.ar['More below']='المزيد بالأسفل';D.ar['API tools']='أدوات API';D.ar['API TOOLS']='أدوات API';}
      }catch(e){}
    }
    function fix(){
      if(!ar())return;
      dict();
      try{
        [].forEach.call(document.querySelectorAll('div,span,h3,p,small,b,em'),function(e){
          if(e.children.length)return;
          var t=String(e.textContent||'').trim();
          if(!MAP[t])return;
          if(e.textContent!==MAP[t])e.textContent=MAP[t];
          try{e.style.textAlign='right';e.style.direction='rtl';}catch(x){}
        });
      }catch(e){}
    }
    setInterval(function(){try{if(!document.hidden)fix();}catch(e){}},500);
    setTimeout(fix,300);
  }catch(e){}})();

  /* 2134: the three profile counters resolve. They used to rest on a dash: the follow numbers were only
     painted when a follow control was painted, which the home profile never does, and the project number
     waited on a flag that screen never set. Nothing is invented here. The numbers are the app's own counts,
     taken from the same rows it counts elsewhere (follows by followee, follows by follower, publicProjects by
     uid), and they are handed to the app's own state so its own painter keeps them - a 0 is painted only when
     the read actually answered 0, and the dash stays while the read is in flight. */
  (function(){try{
    var got=0,fi=null,fo=null,pc=null,busy=0,tries=0;
    function uid(){try{return localStorage.getItem('femo-uid-v1')||localStorage.getItem('bzu-uid');}catch(e){return null;}}
    function dash(id){var e=document.getElementById(id);return !e||String(e.textContent||'').trim()==='-';}
    function needDash(){return dash('xCr')||dash('xCf')||dash('xCp');}
    function localProjects(u){
      try{
        var raw=localStorage.getItem('femo-projects-v1');if(!raw)return null;
        var a=JSON.parse(raw);if(!Array.isArray(a))return null;
        return a.filter(function(p){return p&&(!p.uid||p.uid===u);}).length;
      }catch(e){return null;}
    }
    /* The head is repainted from the app's own template several times a second, and that template writes the
       dash back over anything typed into the element. So the number is not typed into the element: it is set
       as an attribute, and the stylesheet draws it, while the dash itself is given no size. A repaint of the
       text cannot touch either. If the app ever paints a real number, the attribute is cleared and the app's
       own number is the one shown. */
    function paint(id,v){
      var e=document.getElementById(id);if(!e||v===null)return;
      var txt=String(e.textContent||'').trim();
      if(txt==='-'){ if(e.getAttribute('data-bzv')!==String(v)) e.setAttribute('data-bzv',String(v)); return; }
      if(e.hasAttribute('data-bzv')) e.removeAttribute('data-bzv');
    }
    function apply(){
      if(!got)return;
      try{window.__bzFolCnt={followers:fi,following:fo,cached:false};}catch(e){}
      if(pc!==null){try{window.__bzProjOk=1;}catch(e){}}
      paint('xCr',fi);paint('xCf',fo);paint('xCp',pc);
    }
    function resolve(){
      if(busy||got)return;
      var u=uid();if(!u)return;
      busy=1;
      import('./bz-d1.js?v=e83e6e37ea').then(function(D){
        return Promise.all([
          D.countDocs('follows',[D.where('followee','==',u),D.where('status','==','accepted')]),
          D.countDocs('follows',[D.where('follower','==',u),D.where('status','==','accepted')]),
          D.countDocs('publicProjects',[D.where('uid','==',u)])
        ]);
      }).then(function(r){
        busy=0;tries=0;
        if(typeof r[0]==='number')fi=r[0];
        if(typeof r[1]==='number')fo=r[1];
        var lp=localProjects(u);
        if(lp!==null)pc=lp;else if(typeof r[2]==='number')pc=r[2];
        if(fi!==null||fo!==null||pc!==null)got=1;
        apply();
      }).catch(function(){busy=0;tries++;});
    }
    function tick(){
      try{
        if(document.hidden)return;
        var pp=document.getElementById('pp');if(!pp)return;
        var cs=getComputedStyle(pp);if(cs.display==='none'||cs.visibility==='hidden')return;
        if(got){apply();return;}
        if(tries>5)return;
        resolve();
      }catch(e){}
    }
    /* The head is rebuilt from the app's own template on every repaint, and that template prints the dash.
       A watcher that reacts to every DOM change would fight the rebuild in a loop, so this one only ever
       writes when the value on screen is still a dash, at a slow cadence, and it stops after a bounded
       number of passes. Nothing else on the page is written to. */
    var passes=0;
    setInterval(function(){
      try{
        if(document.hidden)return;
        passes++;
        if(passes>400){return;}
        tick();
        apply();
      }catch(e){}
    },300);
    setTimeout(function(){try{tick();apply();}catch(e){}},200);
  }catch(e){}})();
    /* 2132: the last staff row can be scrolled clear of the tab bar instead of hiding under it. */
    +'#dIn{padding-bottom:78px!important}'
    /* 2132: the step-3 card keeps the height it had on 2130 (his own measurement: 329 CSS px). */
    +'#bzFxPn #p3m>div{min-height:329px!important}'
    /* 2132: the profile reads the same size in Arabic as in English. Cairo's line box is taller than
       Inter's, which pushed the name and the two buttons down and made them taller; these two rules
       pin them to the English numbers (name 34px, buttons 43px = 12+19+12). */
    +'html[data-bzhqrtl] #pp .nmx{height:34px!important;line-height:34px!important}'
    +'html[data-bzhqrtl] #pp #xBtns>button{height:43px!important;line-height:19px!important;'
    +'padding-top:12px!important;padding-bottom:12px!important}'
    /* and the three counters row: Cairo made it 63px tall where English is 43 (number 21, label 14). */
    +'html[data-bzhqrtl] #pp #xCn b{height:21px!important;line-height:21px!important;display:block!important}'
    +'html[data-bzhqrtl] #pp #xCn span{height:14px!important;line-height:14px!important;display:block!important;'
    +'margin-top:8px!important}';

  function style() {
    if (document.getElementById('bzAr29Css')) return;
    var s = document.createElement('style'); s.id = 'bzAr29Css'; s.textContent = CSS;
    (document.head || document.documentElement).appendChild(s);
  }

  /* Cairo only where Arabic actually is: an element whose own text carries Arabic letters gets the
     face; bot names, the pixel wordmark, "STEP", the build number keep the font they had. */
  function cairo(root, on) {
    if (!root) return;
    var els = root.querySelectorAll('*');
    for (var i = 0; i < els.length; i++) {
      var e = els[i], has = false;
      for (var c = e.firstChild; c; c = c.nextSibling) {
        if (c.nodeType === 3 && ARRX.test(c.nodeValue)) { has = true; break; }
      }
      if (has && on) {
        if (e.getAttribute('data-bzcairo') !== '1') {
          e.__bzF0 = e.style.fontFamily || '';
          e.setAttribute('data-bzcairo', '1');
        }
        e.style.fontFamily = 'Cairo,system-ui,sans-serif';
      } else if (e.getAttribute('data-bzcairo') === '1') {
        e.style.fontFamily = e.__bzF0 || '';
        e.removeAttribute('data-bzcairo');
      }
    }
  }

  /* The engine reads femo-lang-v1, a store nothing ever wrote. bz2lang is the one store, so this
     keeps the mirror in step - which is also what makes the Settings list highlight the language
     that is actually on - and asks the engine to walk the app when the choice changes. */
  var said = null;
  function engine(code) {
    try { localStorage.setItem('femo-lang-v1', JSON.stringify(code)); } catch (e) {}
    if (said === code) return;
    said = code;
    try { if (typeof window.__bzApplyLang === 'function') window.__bzApplyLang(code); } catch (e) {}
  }

  /* The sign-up layer paints its own pages for steps 2 to 5 in English. This translates those pages
     from the app's own dictionary, plus the few lines the layer words differently - one place, the
     same words as the rest of the app, and no second translator. */
  var ARX = {
    'Pick the agent that runs your office.': 'اختر الأداة التي تدير مكتبك.',
    'works with API': 'يعمل عبر API',
    'soon': 'قريبًا',
    'Copy message for my AI agent': 'انسخ الرسالة لوكيلي الذكي',
    'Generate API key': 'أنشئ مفتاح API',
    'Generate again': 'أنشئ مفتاحًا آخر',
    'Copy the key': 'انسخ المفتاح',
    '3 to 20 letters only.': '٣ إلى ٢٠ حرفًا فقط.',
    'Enter office': 'ادخل المكتب',
    'Sign out': 'تسجيل الخروج',
    'STEP': 'الخطوة',
    'Next': 'التالي',
    'Back': 'رجوع',
    'I don\u2019t use an assistant yet': 'لا أستخدم مساعدًا بعد',
    'Name your office.': 'سمِّ مكتبك.',
    'Your API key.': 'مفتاح API الخاص بك.',
    'Copy this message.': 'انسخ هذه الرسالة.',
    'Make the key your agent uses to reach this office.': 'أنشئ المفتاح الذي يستخدمه وكيلك للوصول إلى هذا المكتب.',
    'Pick your username, the name people see, and your boss.': 'اختر اسم المستخدم، والاسم الذي يراه الناس، ورئيسك.',
    'Send it to your AI agent, then press Next.': 'أرسلها إلى وكيلك الذكي، ثم اضغط التالي.',
    'Choose your AI assistant.': 'اختر مساعدك الذكي.'
  };
  function norm(s) { return String(s).replace(/\s+/g, ' ').trim(); }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  /* 2132: labels are drawn in capitals (SIGN OUT) while the tables are keyed in sentence case,
     so an exact lookup missed them and the English label stayed. The fallback matches without
     regard to case; the wordmark is exempt so it can never turn into a translation. */
  var LOOK_L = null;
  function look(D, t) {
    if (!t) return null;
    if (/^botzaar$/i.test(t)) return null;
    var hit = D[t] || D[cap(t)] || D[t.toUpperCase()] || D[t.toLowerCase()] || null;
    if (hit) return hit;
    if (LOOK_L) { var lk = t.toLowerCase(); if (LOOK_L[lk]) return LOOK_L[lk]; }
    return null;
  }
  function layerTranslate(code) {
    var host = document.body;
    if (!host) return;
    var D = null;
    /* 2132: the language comes in from the caller. Reading it here from a helper this scope does
       not have left it at 'en', so on an Arabic page the layer's own page was never translated:
       its heading, its sub-line and its copy button stayed English while the app's own Next was
       Arabic. */
    if (code === undefined || code === null) { try { code = L(); } catch (e) { code = 'en'; } }
    var on = code !== 'en';
    if (on) {
      D = {};
      /* the app's own dictionary for this language */
      try { var a = window.__bzI18N && window.__bzI18N.D && window.__bzI18N.D[code]; if (a) for (var k in a) D[k] = a[k]; } catch (e) {}
      /* the layer's own ten-language tables, for the lines only it carries */
      try {
        var fx = window.__bzFxDicts;
        if (fx) {
          var m1 = fx.mine, m2 = fx.dict, kk;
          for (kk in m1) { if (m1[kk] && m1[kk][code]) D[kk] = m1[kk][code]; }
          for (kk in m2) { if (m2[kk] && m2[kk][code]) D[kk] = m2[kk][code]; }
        }
      } catch (e) {}
      if (code === 'ar') for (var k2 in ARX) D[k2] = ARX[k2];
    }
    /* 2132: the case-free index for the labels, and the layer's own status lines, which are written
       after the page is painted and so carry their English source until the language changes. */
    LOOK_L = null;
    if (on) {
      try { LOOK_L = {}; for (var lkk in D) { var lll = String(lkk).toLowerCase(); if (!LOOK_L[lll]) LOOK_L[lll] = D[lkk]; } } catch (e) { LOOK_L = null; }
      try {
        var srcs = host.querySelectorAll('[data-bzsrc]');
        for (var si = 0; si < srcs.length; si++) {
          var se = srcs[si], esrc = se.getAttribute('data-bzsrc');
          if (!esrc) continue;
          var eout = fxT(esrc);
          if ((se.textContent || '') !== eout) se.textContent = eout;
        }
      } catch (e) {}
    }
    var w = document.createTreeWalker(host, NodeFilter.SHOW_TEXT, { acceptNode: function (n) {
      var e = n.parentElement; if (!e) return NodeFilter.FILTER_REJECT;
      var tag = e.tagName;
      if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'TEXTAREA' || tag === 'INPUT') return NodeFilter.FILTER_REJECT;
      return n.nodeValue && n.nodeValue.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
    } });
    var jobs = [], n;
    while ((n = w.nextNode())) {
      var raw = n.nodeValue, t = norm(raw);
      if (!on) { if (n.__bzL0 !== undefined && raw !== n.__bzL0) n.nodeValue = n.__bzL0; continue; }
      var v = look(D, t);
      if (v && v !== t) {
        if (n.__bzL0 === undefined) n.__bzL0 = raw;
        var out = raw.replace(t, v);
        /* a trailing full stop that bidi flipped to the front belongs at the end of the line */
        if (/^[.\u2026]+/.test(out) && /[\u0600-\u06FF]/.test(out)) {
          var lead = out.match(/^[.\u2026]+/)[0];
          out = out.slice(lead.length) + lead;
        }
        jobs.push([n, out]);
      }
    }
    for (var i = 0; i < jobs.length; i++) jobs[i][0].nodeValue = jobs[i][1];
  }

  /* English inside an Arabic page: the full stop was landing at the start of the line because the
     run inherited the page's direction. Each element whose own text is English becomes its own
     left-to-right run (isolate), so punctuation sits where it belongs and nothing moves. */
  var ISO = {};
  function isolate(root, on) {
    if (!root) return;
    var els = root.querySelectorAll('h1,h2,h3,p,span,small,div,label,b,em,li,button');
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (el.children.length) continue;
      var t = (el.textContent || '');
      if (!t || !/[A-Za-z]/.test(t) || ARRX.test(t)) continue;
      if (on) {
        if (el.getAttribute('data-bziso') !== '1') { ISO[i] = el.getAttribute('dir'); el.setAttribute('data-bziso', '1'); }
        el.setAttribute('dir', 'ltr');
        el.style.unicodeBidi = 'isolate';
      } else if (el.getAttribute('data-bziso') === '1') {
        el.removeAttribute('data-bziso');
        el.removeAttribute('dir');
        el.style.unicodeBidi = '';
      }
    }
  }

  /* 2132: the office staff row drew the avatar as the row's last box, so the name and its avatar sat
     at opposite ends of the row. The avatar is moved in beside the name, once per row, and the status
     line keeps the far end. Same rule in every language: the avatar follows the name. */
  function staffAvatars(root) {
    var rows = root.querySelectorAll('#dIn .task.av, #dash .task.av');
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i];
      var cv = r.querySelector('canvas.eav') || r.querySelector('canvas');
      var t1 = r.querySelector('.t1');
      var who = r.querySelector('.who');
      if (!cv || !t1 || !who) continue;
      if (cv.parentElement === t1 && who.nextSibling === cv) continue;
      try { t1.insertBefore(cv, who.nextSibling); } catch (e) {}
    }
  }

  function apply() {
    var code = L(), on = code === 'ar';
    face(); words(); extend(); style();
    if (on) document.documentElement.setAttribute('data-bzhqrtl', '1');
    else document.documentElement.removeAttribute('data-bzhqrtl');
    var dash = document.getElementById('dash');
    if (dash && dash.getAttribute('dir') !== (on ? 'rtl' : 'ltr')) dash.setAttribute('dir', on ? 'rtl' : 'ltr');
    /* the sign-up layer's own pages, then every Arabic run on any screen in Cairo */
    layerTranslate(code);
    /* the step-5 hint belongs to "nothing picked yet" only */
    try {
      var hint = document.getElementById('xGah');
      if (hint) {
        var picked = document.querySelector('#xFb.on,#xFg.on');
        hint.style.setProperty('display', picked ? 'none' : '', picked ? 'important' : '');
      }
    } catch (e) {}
    isolate(document.body || document.documentElement, on);
    /* 2132: the app draws its own step line under the layer's page. Only one header may exist, and
       it is the layer's: the app's own line is hidden while the layer's page is up. */
    try {
      var pn = document.getElementById('bzFxPn');
      if (pn) {
        var hs = document.querySelectorAll('h1,h2');
        for (var hi = 0; hi < hs.length; hi++) {
          var h = hs[hi];
          if (pn.contains(h)) continue;
          var ht = (h.textContent || '').replace(/\s+/g, ' ').trim();
          if (/^(الخطوة|Step)\s/.test(ht) && /(من ٥|of 5)/.test(ht)) h.style.setProperty('display', 'none', 'important');
        }
      }
    } catch (e) {}
    /* 2132: the staff avatar belongs beside its name, not at the far edge of the row. */
    try { staffAvatars(document); } catch (e) {}
    cairo(document.body || document.documentElement, on);
    engine(code);
  }

  /* Where he put it: the list that is already in Settings. It is left exactly as it looks - same
     rows, same order, same highlight - but a tap now writes the one store and switches the whole
     app, office included, the way the first page's picker does. */
  var NAMES = { 'English': 'en', 'العربية': 'ar', 'Italiano': 'it', 'Français': 'fr', '中文': 'zh',
    'Korean': 'ko', '한국어': 'ko', 'हिन्दी': 'hi', 'Русский': 'ru', 'Português': 'pt', 'Español': 'es' };
  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest ? e.target.closest('#xLgG button[data-l], #xLangL button, #xLang button') : null;
    if (!b) return;
    var code = b.getAttribute('data-l') || NAMES[(b.textContent || '').trim()];
    if (!code) return;
    save(code);
    said = null;
    setTimeout(apply, 0);
  }, true);

  (function early() {
    try {
      var code = L();
      document.documentElement.lang = code;
      if (code === 'ar') document.documentElement.setAttribute('data-bzhqrtl', '1');
      face(); words();
    } catch (e) {}
    try {
      var mo = new MutationObserver(function () { try { apply(); } catch (e) {} });
      var start = function () {
        try { mo.observe(document.body || document.documentElement, { childList: true, subtree: true, characterData: true }); } catch (e) {}
        try { apply(); } catch (e) {}
      };
      if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
    } catch (e) {}
  })();

  setInterval(function () { try { apply(); } catch (e) {} }, 400);
  try { window.__bzArApply = apply; } catch (e) {}
})();

  /* 2153: the layer's sign-out is a DIV with cursor:pointer and no role or tabindex, so a keyboard or
     screen-reader member cannot reach it, and its click handler picks the first matching node in the
     document - #acBtn, a display:none legacy button - so a tap did nothing. Measured on the served build:
     exactly two candidates, acBtn (display:none) first and bzSetOut second, both 0x0 while the settings
     section is closed. The node is replaced by a real button with one handler of its own: it prefers a
     candidate that is actually on screen, and when there is none it calls the app's own __bzOutThenReload.
     The old node is replaced rather than added to, so the builder's listener goes with it and no second
     sign-out can fire; a 1500ms guard covers the one tick where the builder could re-attach. */
  (function () {
    if (window.__bzSoBtn2153) return;
    window.__bzSoBtn2153 = 1;
    var last = 0;
    function go() {
      var t = Date.now();
      if (t - last < 1500) return;
      last = t;
      var pick = null;
      Array.prototype.forEach.call(document.querySelectorAll('button,a,[role=button]'), function (n) {
        if (pick || n.id === 'bzFxSignOut') return;
        if (!/^(sign out|تسجيل الخروج)$/i.test((n.textContent || '').trim())) return;
        var r = n.getBoundingClientRect();
        if (r.width > 0 && r.height > 0) pick = n;
      });
      if (pick) { window.__bzSoPath = 'visible'; try { pick.click(); } catch (e) {} return; }
      if (typeof window.__bzOutThenReload === 'function') { window.__bzSoPath = 'reload'; try { window.__bzOutThenReload(); } catch (e) {} return; }
      var st = document.getElementById('bzSetOut');
      if (st) { window.__bzSoPath = 'settings'; try { st.click(); } catch (e) {} }
    }
    function up() {
      var el = document.getElementById('bzFxSignOut');
      if (!el || el.getAttribute('data-bzso') === '1') return;
      var b = document.createElement('button');
      b.id = 'bzFxSignOut';
      b.type = 'button';
      b.setAttribute('data-bzso', '1');
      b.setAttribute('role', 'button');
      b.setAttribute('tabindex', '0');
      b.setAttribute('aria-label', 'تسجيل الخروج');
      b.textContent = (el.textContent || '').trim();
      b.style.cssText = (el.getAttribute('style') || '') +
        ';background:none;border:0;padding:0;margin:0;font:inherit;font-size:9px;letter-spacing:.14em;font-weight:700;color:#8fa0c8;cursor:pointer;pointer-events:auto';
      b.addEventListener('click', go);
      b.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') { e.preventDefault(); go(); }
      });
      try { el.parentNode.replaceChild(b, el); } catch (e) {}
    }
    up();
    setInterval(up, 400);
  })();

  boot();
})();
