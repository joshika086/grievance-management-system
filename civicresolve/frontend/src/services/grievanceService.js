import { detectPriority } from './classifier';
import {
  addNotification,
  generateComplaintCode,
  getComplaints,
  getDepartments,
  getSession,
  normalizePriority,
  saveComplaints,
} from './storage';

function sortByLatest(list) {
  return [...list].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

export function computeDashboardStats(complaints) {
  const totalGrievances = complaints.length;
  const pendingGrievances = complaints.filter((c) => c.status === 'PENDING').length;
  const inProgressGrievances = complaints.filter((c) => c.status === 'IN_PROGRESS').length;
  const resolvedGrievances = complaints.filter((c) => c.status === 'RESOLVED').length;

  const priorityCounts = {
    HIGH: complaints.filter((c) => normalizePriority(c.priority) === 'HIGH').length,
    MEDIUM: complaints.filter((c) => normalizePriority(c.priority) === 'MEDIUM').length,
    LOW: complaints.filter((c) => normalizePriority(c.priority) === 'LOW').length,
  };

  const deptCountsMap = {};
  for (const c of complaints) {
    const name = c.departmentName || 'Unassigned';
    deptCountsMap[name] = (deptCountsMap[name] || 0) + 1;
  }

  const departmentStats = Object.entries(deptCountsMap)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);

  return {
    totalGrievances,
    pendingGrievances,
    inProgressGrievances,
    resolvedGrievances,
    priorityCounts,
    departmentStats,
    recentGrievances: sortByLatest(complaints).slice(0, 5),
  };
}

export const grievanceService = {
  async getCitizenDashboard() {
    const user = getSession()?.user;
    const all = getComplaints();
    const mine = user ? all.filter((c) => c.citizenId === user.id) : all;
    return computeDashboardStats(mine);
  },

  async getMyGrievances() {
    const user = getSession()?.user;
    const all = getComplaints();
    const mine = user ? all.filter((c) => c.citizenId === user.id) : all;
    return sortByLatest(mine);
  },

  async trackByGrievanceCode(grievanceCode) {
    const code = grievanceCode?.trim().toLowerCase();
    if (!code) {
      throw new Error('Please enter a valid complaint ID.');
    }

    const user = getSession()?.user;
    const found = getComplaints().find((c) => c.grievanceCode.toLowerCase() === code);
    if (!found) {
      throw new Error(`No complaint found with ID "${grievanceCode}".`);
    }

    if (user && user.role !== 'ADMIN' && found.citizenId !== user.id) {
      throw new Error('You can only track complaints submitted from your account.');
    }

    return found;
  },

  async submitGrievance(payload) {
    const user = getSession()?.user;
    const departments = getDepartments();
    const complaints = getComplaints();

    const title = payload.title?.trim();
    const description = payload.description?.trim();
    const citizenName = (payload.citizenName || user?.fullName || '').trim();
    const citizenEmail = (payload.citizenEmail || user?.email || '').trim();
    const citizenMobile = (payload.citizenMobile || user?.mobileNumber || '').trim();
    const location = payload.location?.trim();
    const address = (payload.address || location || '').trim();

    if (!title || !description || !citizenName || !citizenEmail || !citizenMobile || !location) {
      throw new Error('Please complete all required complaint fields.');
    }

    const deptIdNum = payload.departmentId ? Number(payload.departmentId) : null;
    const selectedDept = departments.find((d) => d.id === deptIdNum);
    const now = new Date().toISOString();
    const grievanceCode = generateComplaintCode();

    const detectedPriority = detectPriority(`${title} ${description}`);
    const finalPriority = payload.priority
      ? normalizePriority(payload.priority)
      : detectedPriority;

    const newComplaint = {
      id: Date.now(),
      grievanceCode,
      title,
      description,
      location,
      address,
      category: payload.category?.trim() || payload.suggestedCategory || 'General Civic Issue',
      suggestedCategory: payload.suggestedCategory || '',
      suggestedDepartment: payload.suggestedDepartment || '',
      suggestedPriority: payload.suggestedPriority || detectedPriority,
      classificationReason: payload.classificationReason || '',
      priority: finalPriority,
      status: 'PENDING',
      imageUrl: payload.imageUrl || '',
      citizenId: user?.id ?? Date.now(),
      citizenName,
      citizenEmail,
      citizenMobile,
      departmentId: selectedDept ? selectedDept.id : null,
      departmentName: selectedDept ? selectedDept.name : '',
      createdAt: now,
      updatedAt: now,
      history: [
        {
          id: Date.now() + 1,
          status: 'PENDING',
          remarks: selectedDept
            ? `Complaint submitted and routed to ${selectedDept.name}.`
            : 'Complaint submitted by citizen.',
          updatedByName: citizenName,
          createdAt: now,
        },
      ],
    };

    saveComplaints([newComplaint, ...complaints]);

    if (user?.id) {
      addNotification({
        userId: user.id,
        grievanceId: newComplaint.id,
        grievanceCode,
        title: `Complaint Submitted: ${grievanceCode}`,
        message: `"${title}" has been saved locally with status Pending.`,
      });
    }

    return newComplaint;
  },
};
