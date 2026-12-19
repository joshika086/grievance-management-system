import { getDepartments, saveDepartments } from './storage';

export const departmentService = {
  async getActiveDepartments() {
    return getDepartments()
      .filter((d) => d.active)
      .sort((a, b) => a.name.localeCompare(b.name));
  },

  async getAllDepartments() {
    return [...getDepartments()].sort((a, b) => a.name.localeCompare(b.name));
  },

  async createDepartment(payload) {
    const list = getDepartments();
    const name = payload.name.trim();
    const code = payload.code.trim().toUpperCase();

    if (list.some((d) => d.name.toLowerCase() === name.toLowerCase())) {
      throw new Error('A department with this name already exists.');
    }
    if (list.some((d) => d.code.toLowerCase() === code.toLowerCase())) {
      throw new Error('A department with this code already exists.');
    }

    const newDept = {
      id: Date.now(),
      name,
      code,
      description: payload.description?.trim() || '',
      contactEmail: payload.contactEmail?.trim() || '',
      active: payload.active !== false,
    };

    saveDepartments([...list, newDept]);
    return newDept;
  },

  async updateDepartment(id, payload) {
    const list = getDepartments();
    const exists = list.find((d) => d.id === Number(id));
    if (!exists) {
      throw new Error('Department not found.');
    }

    const name = payload.name.trim();
    const code = payload.code.trim().toUpperCase();

    if (list.some((d) => d.id !== exists.id && d.name.toLowerCase() === name.toLowerCase())) {
      throw new Error('Another department already uses this name.');
    }
    if (list.some((d) => d.id !== exists.id && d.code.toLowerCase() === code.toLowerCase())) {
      throw new Error('Another department already uses this code.');
    }

    const updatedDept = {
      ...exists,
      name,
      code,
      description: payload.description?.trim() || '',
      contactEmail: payload.contactEmail?.trim() || '',
      active: payload.active !== false,
    };

    saveDepartments(list.map((d) => (d.id === exists.id ? updatedDept : d)));
    return updatedDept;
  },

  async deleteDepartment(id) {
    const list = getDepartments();
    saveDepartments(list.map((d) => (d.id === Number(id) ? { ...d, active: false } : d)));
  },
};
