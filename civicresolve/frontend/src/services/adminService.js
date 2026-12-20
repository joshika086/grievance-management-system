import { computeDashboardStats } from './grievanceService';
import {
  addNotification,
  getComplaints,
  getDepartments,
  getSession,
  normalizePriority,
  saveComplaints,
} from './storage';

const STATUS_LABELS = {
  PENDING: 'Pending',
  IN_PROGRESS: 'In Progress',
  RESOLVED: 'Resolved',
};

export const adminService = {
  async getDashboardStats() {
    const all = getComplaints();
    return {
      ...computeDashboardStats(all),
      recentGrievances: [...all]
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 8),
    };
  },

  async getAllGrievances(params = {}) {
    let list = [...getComplaints()].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    if (params.status && params.status !== 'ALL') {
      list = list.filter((c) => c.status === params.status);
    }

    if (params.departmentId && params.departmentId !== 'ALL') {
      list = list.filter((c) => String(c.departmentId) === String(params.departmentId));
    }

    if (params.priority && params.priority !== 'ALL') {
      list = list.filter((c) => normalizePriority(c.priority) === params.priority);
    }

    if (params.search?.trim()) {
      const q = params.search.trim().toLowerCase();
      list = list.filter(
        (c) =>
          c.grievanceCode?.toLowerCase().includes(q) ||
          c.title?.toLowerCase().includes(q) ||
          c.category?.toLowerCase().includes(q) ||
          c.citizenName?.toLowerCase().includes(q) ||
          c.departmentName?.toLowerCase().includes(q)
      );
    }

    return list;
  },

  async getGrievanceById(id) {
    const found = getComplaints().find((c) => c.id === Number(id));
    if (!found) throw new Error('Complaint not found.');
    return found;
  },

  async updateGrievance(id, { departmentId, status, remarks }) {
    const list = getComplaints();
    const departments = getDepartments();
    const actor = getSession()?.user;
    const target = list.find((c) => c.id === Number(id));

    if (!target) {
      throw new Error('Complaint not found.');
    }

    let nextDeptId = target.departmentId;
    let nextDeptName = target.departmentName;
    const notes = [];

    if (departmentId !== undefined && departmentId !== null && departmentId !== '') {
      const dept = departments.find((d) => d.id === Number(departmentId));
      if (dept) {
        if (dept.id !== target.departmentId) {
          notes.push(`Department updated to ${dept.name}.`);
        }
        nextDeptId = dept.id;
        nextDeptName = dept.name;
      }
    }

    const nextStatus = status || target.status;
    if (remarks?.trim()) {
      notes.push(remarks.trim());
    } else if (notes.length === 0) {
      notes.push(`Status updated to ${STATUS_LABELS[nextStatus] || nextStatus}.`);
    }

    const now = new Date().toISOString();
    const noteText = notes.join(' ');
    const historyEntry = {
      id: Date.now(),
      status: nextStatus,
      remarks: noteText,
      updatedByName: actor?.fullName || 'Administrator',
      createdAt: now,
    };

    const updated = {
      ...target,
      departmentId: nextDeptId,
      departmentName: nextDeptName,
      status: nextStatus,
      updatedAt: now,
      history: [historyEntry, ...(target.history || [])],
    };

    saveComplaints(list.map((c) => (c.id === target.id ? updated : c)));

    addNotification({
      userId: target.citizenId,
      grievanceId: updated.id,
      grievanceCode: updated.grievanceCode,
      title: `Status Updated: ${updated.grievanceCode}`,
      message: noteText,
    });

    return updated;
  },
};
