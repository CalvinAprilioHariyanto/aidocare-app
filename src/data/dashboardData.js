// Derives profile completion percentage from the user object.
// Extend this list as more profile fields are added.
export function getProfileCompletion(user) {
  if (!user) return { percent: 0, missing: [] };

  const fields = [
    { key: "firstName", label: "First name" },
    { key: "lastName", label: "Last name" },
    { key: "email", label: "Email" },
    { key: "phone", label: "Phone number" },
    { key: "dateOfBirth", label: "Date of birth" },
    { key: "gender", label: "Gender" },
    { key: "bloodType", label: "Blood type" },
  ];

  const filled = fields.filter((f) => {
    const val = user[f.key];
    return val !== undefined && val !== null && val !== "";
  });

  const missing = fields
    .filter((f) => {
      const val = user[f.key];
      return val === undefined || val === null || val === "";
    })
    .map((f) => f.label);

  const percent = Math.round((filled.length / fields.length) * 100);
  return { percent, missing };
}
