/* ==========================================================================
   ACCESS LIST  ·  who may open the Flasher
   ==========================================================================

   When someone opens the Flasher, a pop-up asks for their email.
   If the email is on the list below, the Flasher opens.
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

  /* ------------------------------------------------------------------------
     EMAILS THAT MAY OPEN THE FLASHER  (one per line)
     ------------------------------------------------------------------------ */
  emails: [
    // ----- CognoSpace team -----
    '21ag1a6951@gmail.com',
    //'trainer1@example.com',
    //'trainer2@example.com',

    // ----- Schools -----
    //'teacher1@example.com',
    //'teacher2@example.com',

    // add new emails above this line
  ],

  /* ------------------------------------------------------------------------
     OPTIONAL: let a WHOLE email domain in.
     Anyone whose email ends with one of these may open the Flasher.
     Example:  '@cognospace.in'  lets in  anyone@cognospace.in
     Leave the list empty  [ ]  to allow only the emails above.
     ------------------------------------------------------------------------ */
  domains: [
    // '@cognospace.in',
  ],
};
