export function formatVisitDate(dateStr) {
  if (!dateStr) return '';
  const date = new Date(`${dateStr}T00:00:00`);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diff = Math.round((date - today) / 86400000);
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Tomorrow';
  return date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
}

export function getDoctorName(appointment) {
  return appointment?.doctorName || appointment?.doctor?.name || 'Your doctor';
}

export function getSpecialty(appointment) {
  return appointment?.specialty || appointment?.doctor?.specialty || 'General practice';
}
