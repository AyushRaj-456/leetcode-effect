# Privacy Policy for LeetCode Effects

**Last Updated:** November 2026

LeetCode Effects ("the extension", "we", "our") is dedicated to protecting user privacy. This Privacy Policy explains our practices regarding user data and permissions.

---

### 1. Zero Data Collection
LeetCode Effects does **not** collect, transmit, sell, or share any personal data, source code, or telemetry. 

- **No Code Access:** The extension never inspects, records, or transmits the source code you write or submit.
- **No Remote Telemetry:** The extension contains zero tracking scripts, analytics libraries, or third-party SDKs.
- **No External Servers:** We do not operate external servers to log user activity or store user records.

---

### 2. Local Device Storage
All user data remains strictly on your local computer using the browser's local storage APIs (`chrome.storage.local`):

- **User Preferences:** Selected themes, sound volumes, voice persona choices, and accessibility settings.
- **Custom Content:** Any custom themes, imported audio files, or locally recorded voice lines you create.
- **Session Progress:** Local counts for celebration streaks and animations.

You can export or delete all locally stored data at any time from the extension's Settings page.

---

### 3. Permissions Used and Justification
The extension requests only the minimum permissions necessary to function:

- **Host Permission (`https://leetcode.com/*`):** Required exclusively to detect user clicks on the submission button, read verdict outcome status (such as Accepted or Wrong Answer), and render celebration or defeat animation overlays on the page.
- **`storage`:** Used to persist your theme and sound preferences locally on your device.
- **`unlimitedStorage`:** Used so that user-created themes, custom audio files, or voice recordings do not exceed standard browser storage limits.

---

### 4. Spoken Voice Features
Voice reactions use your browser's built-in Web Speech API (`speechSynthesis`). Spoken phrases are pre-written celebration or encouragement lines. They never speak or include your code, personal data, or problem content. For complete offline privacy, users can enable the "Only use voices that run on this device" setting in options.

---

### 5. Policy Updates
Any updates to this Privacy Policy will be reflected in this document and published directly in this repository.

---

### 6. Contact
If you have any questions or feedback regarding this Privacy Policy, please open an issue on the project's official GitHub repository:
https://github.com/AyushRaj-456/leetcode-effect
