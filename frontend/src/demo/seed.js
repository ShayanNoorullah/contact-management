// Sample data for the browser demo. Dates are relative to today so it never looks stale.
export const DEMO_USER = {
  firstName: 'Alex',
  lastName: 'Morgan',
  email: 'demo@contacthub.app',
  phoneNumber: '+1 415 555 0100',
  password: 'demo1234',
};

const people = [
  ['Aisha', 'Rahman', 'Product Manager, Northwind', [['aisha.rahman@northwind.com', 'work']], [['+1 415 555 0134', 'work'], ['+1 628 555 0190', 'personal']]],
  ['Ben', 'Carter', 'Software Engineer, Lumen Labs', [['ben@lumenlabs.io', 'work'], ['ben.carter@gmail.com', 'personal']], [['+1 212 555 0147', 'work']]],
  ['Camila', 'Torres', 'UX Designer', [['camila.torres@studio.co', 'work']], [['+34 612 555 019', 'personal']]],
  ['Daniel', 'Okafor', 'Account Executive, Brightline', [['d.okafor@brightline.com', 'work']], [['+44 20 7946 0321', 'work']]],
  ['Elena', 'Petrova', 'Data Scientist', [['elena.petrova@datawise.ai', 'work']], [['+1 650 555 0112', 'work']]],
  ['Farhan', 'Siddiqui', 'Founder, Tidepool', [['farhan@tidepool.app', 'work'], ['farhan.s@outlook.com', 'personal']], [['+92 300 555 0178', 'personal']]],
  ['Grace', 'Liu', 'Recruiter, Helix Talent', [['grace.liu@helixtalent.com', 'work']], [['+1 312 555 0165', 'work']]],
  ['Hassan', 'Ali', 'Accountant', [['hassan.ali@ledgerly.com', 'work']], [['+971 50 555 0143', 'work']]],
  ['Isabelle', 'Dubois', 'Marketing Lead, Orbit', [['isabelle@orbit.fr', 'work']], [['+33 6 55 50 12 34', 'personal']]],
  ['James', "O'Connor", 'Landlord', [['james.oconnor@gmail.com', 'personal']], [['+1 415 555 0181', 'home']]],
  ['Keiko', 'Tanaka', 'Engineering Manager, Kite', [['keiko.tanaka@kite.dev', 'work']], [['+81 90 5550 1122', 'work']]],
  ['Liam', 'Walsh', 'Personal trainer', [], [['+1 415 555 0199', 'personal']]],
  ['Maya', 'Patel', 'Dentist, Smile Studio', [['frontdesk@smilestudio.com', 'work']], [['+1 415 555 0123', 'work']]],
  ['Noah', 'Fischer', 'Backend Developer', [['noah.fischer@cloudnine.de', 'work']], [['+49 151 5550 4433', 'work']]],
  ['Olivia', 'Brooks', 'Sister', [['olivia.brooks@icloud.com', 'personal']], [['+1 628 555 0107', 'personal']]],
  ['Priya', 'Nair', 'Investor, Seedwell Capital', [['priya@seedwell.vc', 'work']], [['+1 650 555 0158', 'work']]],
  ['Rafael', 'Costa', 'Photographer', [['rafael@costaphoto.com', 'work']], [['+55 11 95550 2211', 'personal']]],
  ['Sara', 'Kim', 'Lawyer, Kim and Park LLP', [['sara.kim@kimpark.law', 'work']], [['+1 213 555 0176', 'work']]],
  ['Tom', 'Becker', 'Neighbour', [], [['+1 415 555 0140', 'home']]],
  ['Usman', 'Sheikh', 'DevOps Engineer, Stackline', [['usman@stackline.io', 'work']], [['+92 321 555 0119', 'work']]],
  ['Victoria', 'Hughes', 'Event Planner', [['victoria@hughesevents.com', 'work']], [['+44 7700 900 512', 'work']]],
  ['William', 'Zhang', 'Mentor', [['william.zhang@gmail.com', 'personal']], [['+1 408 555 0131', 'personal']]],
  ['Yasmin', 'Haddad', 'Doctor, City Clinic', [['appointments@cityclinic.org', 'work']], [['+1 415 555 0170', 'work']]],
  ['Zoe', 'Adams', 'Book club', [['zoe.adams@proton.me', 'personal']], []],
];

export function buildSeed() {
  const now = Date.now();
  let emailId = 1;
  let phoneId = 1;
  const contacts = people.map(([firstName, lastName, title, emails, phones], i) => {
    const created = new Date(now - (people.length - i) * 36e5 * 31).toISOString();
    return {
      id: i + 1,
      firstName,
      lastName,
      title,
      emails: emails.map(([email, label]) => ({ id: emailId++, email, label })),
      phones: phones.map(([phoneNumber, label]) => ({ id: phoneId++, phoneNumber, label })),
      createdAt: created,
      updatedAt: created,
    };
  });
  return {
    users: [{ id: 1, ...DEMO_USER, createdAt: new Date(now - 90 * 864e5).toISOString() }],
    contacts: { 1: contacts },
    nextIds: { user: 2, contact: contacts.length + 1, email: emailId, phone: phoneId },
  };
}
