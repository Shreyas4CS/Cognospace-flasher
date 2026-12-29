/* ==========================================================================
   ACCESS LIST  ·  who may open the Flasher
   ==========================================================================

   When someone opens the Flasher, a pop-up asks them to
   "Sign in with Google" and pick their Google account.
   If that account's email is on the list below, the Flasher opens.
   If it isn't, they see "Access denied".

   HOW TO GIVE SOMEONE ACCESS
     1. Copy any line in the list below, e.g.   'teacher1@example.com',
     2. Paste it on a new line inside the [ ... ] and change the email.
     3. Keep the quotes '...' and the comma , at the end of the line.
     4. Save the file and upload it with the rest of the site.

   HOW TO REMOVE SOMEONE
     Delete their line (or put // in front of it).
     They are signed out the next time they open the page.

   GOOD TO KNOW
     - Capital letters don't matter: Teacher@School.com = teacher@school.com
     - Lines starting with // are notes and are ignored.
     - To switch the sign-in off for everyone, set  enabled: false
   ========================================================================== */

window.COGGY_ACCESS = {

  /* true = ask for an email before the Flasher opens
     false = anyone can open the Flasher                                     */
  enabled: true,

  /* Sign people out after this many minutes with no clicks, typing or
     scrolling on the page. Upload jobs are never cut off halfway.
     0 = never sign out automatically.                                       */
  idleMinutes: 10,

  /* ------------------------------------------------------------------------
     GOOGLE SIGN-IN  ·  paste your Google Client ID between the quotes
     ------------------------------------------------------------------------
     Leave it empty  ''  and the pop-up asks people to TYPE their email
     instead (no Google button).

     How to get a Client ID (once, about 5 minutes, free):
       1. Go to  https://console.cloud.google.com/  and sign in.
       2. Create a project (any name, e.g. "Coggy Flasher").
       3. Menu -> APIs & Services -> OAuth consent screen:
          pick "External", fill in the app name and your email, save.
          (Under "Audience", press "Publish app" so anyone can sign in.)
       4. Menu -> APIs & Services -> Credentials -> Create credentials
          -> OAuth client ID -> Application type: "Web application".
       5. Under "Authorized JavaScript origins" add the address of this
          website, e.g.  https://flasher.cognospace.in
          and, for testing on your computer,  http://localhost:8000
       6. Press Create and copy the Client ID. It looks like
          1234567890-abcdefg.apps.googleusercontent.com
          Paste it below.
     The Client ID is not a secret: it is fine for it to be in this file.  */
  googleClientId: '248211387975-3s6pqogf5q1hmklrn06sv2o6rg8hj8ni.apps.googleusercontent.com',

  /* ------------------------------------------------------------------------
     EMAILS THAT MAY OPEN THE FLASHER  (one per line)
     ------------------------------------------------------------------------ */
  emails: [
    // ----- CognoSpace Educator -----
    //'21ag1a6951@gmail.com',
    //'sukanya.koona@cognospace.in',
    'cauvery.vr@cognospace.in',
    'shreyas.proddutoori@cognospace.in',
    //'krishna.pawar@cognospace.in',
  //'manasa.jogu@cognospace.in',
  //'deepthi.siripuram@cognospace.in',
    'akash.s@cognospace.in',
    'mallika.talluri@cognospace.in',
    'bhargav.nirujogi@cognospace.in',
    'nishanth.rathna@cognospace.in',
    'veerababu.veera1@gmail.com',

    // ----- Non educator schools -----
    //'teacher1@example.com',
    //'teacher2@example.com',

    // add new emails above this line
  ],

  /* ------------------------------------------------------------------------
     OPTIONAL: let a WHOLE nemail domain in.
     Anyone whose email ends with one of these may open the Flasher.
     Example:  '@cognospace.in'  lets in  anyone@cognospace.in
     Leave the list empty  [ ]  to allow only the emails above.
     ------------------------------------------------------------------------ */
  domains: [
    // '@cognospace.in',
  ],
};
