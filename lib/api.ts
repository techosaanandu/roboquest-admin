import { Course, Authority } from "@/types";

export const BASE_URL = "http://192.168.1.48:8080/v1";

const HEADERS = {
  "Content-Type": "application/json",
  "X-Firebase-AppCheck": "anandu", // TODO: Replace with actual App Check token logic
};

/**
 * Service for managing Course related API interactions.
 */
export const courseApi = {
  /**
   * Fetches the list of all courses, optionally filtered by keyword.
   * @param keyword - Optional search keyword to filter courses.
   * @returns Promise<Course[]> - A promise that resolves to an array of courses.
   */
  getAll: async (keyword?: string, token?: string): Promise<Course[]> => {
    const url = keyword
      ? `${BASE_URL}/courses?keyword=${encodeURIComponent(keyword)}`
      : `${BASE_URL}/courses`;

    try {
      const response = await fetch(url, {
        headers: {
          Authorization: token ? `Bearer ${token}` : "",
          "X-Firebase-AppCheck": "anandu",
        },
      });
      if (!response.ok)
        throw new Error(`Failed to fetch courses: ${response.statusText}`);
      const result = await response.json();

      // Handle wrapped data (e.g. { data: [], status: 200 } or { courses: [] })
      const courses = Array.isArray(result)
        ? result
        : result.data || result.courses || [];
      console.log("courses", courses);

      // Normalize ID field from _id to id if necessary
      return courses.map((c: any) => ({
        ...c,
        id: c.id || c._id,
      }));
    } catch (error) {
      console.error("Network Error:", error);
      throw new Error(
        "Could not connect to the backend server. Please check if the server is running at " +
          BASE_URL,
      );
    }
  },

  /**
   * Fetches a single course by its unique identifier.
   * @param id - The ID of the course to retrieve.
   * @returns Promise<Course> - A promise that resolves to the course object.
   */
  getById: async (id: string, token?: string): Promise<Course> => {
    try {
      const response = await fetch(`${BASE_URL}/courses/${id}`, {
        headers: {
          Authorization: token ? `Bearer ${token}` : "",
          "X-Firebase-AppCheck": "anandu",
        },
      });
      if (!response.ok)
        throw new Error(`Failed to fetch course: ${response.statusText}`);
      const result = await response.json();

      // Handle wrapped data
      const course = result.data || result.course || result;

      // Normalize ID
      return {
        ...course,
        id: course.id || course._id,
      };
    } catch (error) {
      console.error("Network Error:", error);
      throw new Error(
        "Could not connect to the backend server. Please check if the server is running at " +
          BASE_URL,
      );
    }
  },

  /**
   * Creates a new course.
   * @param course - The course data to create (excluding ID).
   * @returns Promise<Course> - A promise that resolves to the newly created course.
   */
  create: async (
    course: Omit<Course, "id">,
    token?: string,
  ): Promise<Course> => {
    const response = await fetch(`${BASE_URL}/courses`, {
      method: "POST",
      headers: {
        ...HEADERS,
        Authorization: token ? `Bearer ${token}` : "",
      },
      body: JSON.stringify(course),
    });
    if (!response.ok)
      throw new Error(`Failed to create course: ${response.statusText}`);
    return response.json();
  },

  /**
   * Updates an existing course.
   * @param id - The ID of the course to update.
   * @param course - The partial course data to update.
   * @returns Promise<Course> - A promise that resolves to the updated course.
   */
  update: async (
    id: string,
    course: Partial<Course>,
    token?: string,
  ): Promise<Course> => {
    console.log("course1", course);
    console.log("token1", token);
    const response = await fetch(`${BASE_URL}/courses/${id}`, {
      method: "PATCH",
      headers: {
        ...HEADERS,
        Authorization: token ? `Bearer ${token}` : "",
      },
      body: JSON.stringify(course),
    });
    if (!response.ok)
      throw new Error(`Failed to update course: ${response.statusText}`);
    return response.json();
  },

  /**
   * Deletes a course by its ID.
   * @param id - The ID of the course to delete.
   * @returns Promise<void>
   */
  delete: async (id: string, token?: string): Promise<void> => {
    const response = await fetch(`${BASE_URL}/courses/${id}`, {
      method: "DELETE",
      headers: {
        Authorization: token ? `Bearer ${token}` : "",
        "X-Firebase-AppCheck": "anandu",
      },
    });
    if (!response.ok)
      throw new Error(`Failed to delete course: ${response.statusText}`);
  },
};

/**
 * Service for managing Student related API interactions.
 */
export const studentApi = {
  /**
   * Fetches students by school code.
   */
  getBySchool: async (schoolCode: string, token?: string): Promise<any[]> => {
    const url = `${BASE_URL}/admin/students?schoolCode=${encodeURIComponent(schoolCode)}`;
    const response = await fetch(url, {
      headers: {
        Authorization: token ? `Bearer ${token}` : "",
        "X-Firebase-AppCheck": "anandu",
      },
    });
    if (!response.ok) throw new Error("Failed to fetch students");
    const data = await response.json();
    console.log(`Fetched students for ${schoolCode}:`, data);
    const students =
      data.students || data.data || (Array.isArray(data) ? data : []);
    console.log("students", students);

    return students.map((s: any) => ({
      ...s,
      id: s.userId || s.id || s._id,
    }));
  },

  /**
   * Updates student status (active/inactive) using the unified users/:type/:id/:action endpoint.
   */
  updateStatus: async (
    studentId: string,
    role: string,
    token?: string,
  ): Promise<void> => {
    const url = `${BASE_URL}/admin/users/students/${studentId}/toggle-status`;
    const response = await fetch(url, {
      method: "PATCH",
      headers: {
        ...HEADERS,
        Authorization: token ? `Bearer ${token}` : "",
      },
    });
    if (!response.ok) throw new Error(`Failed to toggle status`);
  },

  /**
   * Adds multiple students.
   */
  addBatch: async (students: any[], token?: string): Promise<void> => {
    const response = await fetch(`${BASE_URL}/admin/students/add`, {
      method: "POST",
      headers: {
        ...HEADERS,
        Authorization: token ? `Bearer ${token}` : "",
      },
      body: JSON.stringify({ students }),
    });
    console.log("response", response);
    if (!response.ok) throw new Error("Failed to add students");
  },
};

/**
 * Service for managing Admin related API interactions (self-management).
 */
export const adminApi = {
  /**
   * Fetches the profile of the currently logged-in admin.
   */
  getMe: async (token?: string): Promise<any> => {
    const response = await fetch(`${BASE_URL}/admin/me`, {
      headers: {
        Authorization: token ? `Bearer ${token}` : "",
        "X-Firebase-AppCheck": "anandu",
      },
    });
    if (!response.ok) throw new Error("Failed to fetch admin profile");
    const text = await response.text();
    const result = text ? JSON.parse(text) : {};
    return result.data || result;
  },

  /**
   * Updates the profile of the currently logged-in admin.
   */
  updateMe: async (data: any, token?: string): Promise<any> => {
    const response = await fetch(`${BASE_URL}/admin/me`, {
      method: "PATCH",
      headers: {
        ...HEADERS,
        Authorization: token ? `Bearer ${token}` : "",
      },
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error("Failed to update admin profile");
    const text = await response.text();
    const result = text ? JSON.parse(text) : {};
    return result.data || result;
  },
};

/**
 * Service for managing Authority related API interactions.
 */
export const authorityApi = {
  /**
   * Fetches the list of all authorities.
   */
  getAll: async (token?: string): Promise<Authority[]> => {
    const response = await fetch(`${BASE_URL}/admin/authorities`, {
      headers: {
        Authorization: token ? `Bearer ${token}` : "",
        "X-Firebase-AppCheck": "anandu",
      },
    });
    if (!response.ok) throw new Error("Failed to fetch authorities");
    const data = await response.json();
    const authorities =
      data.data || data.authorities || (Array.isArray(data) ? data : []);

    return authorities.map((a: any) => ({
      ...a,
      id: a.userId || a.id || a._id,
    }));
  },
};

/**
 * Service for managing Lab Component related API interactions.
 */
export const labComponentApi = {
  getAll: async (token?: string): Promise<any[]> => {
    const response = await fetch(`${BASE_URL}/virtual-labs/components`, {
      method: "GET",
      headers: {
        Authorization: token ? `Bearer ${token}` : "",
        "X-Firebase-AppCheck": "anandu",
      },
    });
    if (!response.ok) throw new Error("Failed to fetch lab components");
    const result = await response.json();
    console.log("result", result);
    return result.data || result;
  },

  create: async (data: any, token?: string): Promise<any> => {
    const component = {
      id: data.id,
      name: data.name,
      sourceUrl: data.svgPath,
      targetWidth: data.width,
      targetHeight: data.height,
      svgViewBoxWidth: data.svgViewBoxWidth,
      svgViewBoxHeight: data.svgViewBoxHeight,
      defaultScale: data.defaultScale,
    };
    console.log("component", component);
    const response = await fetch(`${BASE_URL}/virtual-labs/components`, {
      method: "POST",
      headers: {
        ...HEADERS,
        Authorization: token ? `Bearer ${token}` : "",
      },
      body: JSON.stringify(component),
    });
    if (!response.ok) throw new Error("Failed to create lab component");
    return response.json();
  },

  update: async (id: string, data: any, token?: string): Promise<any> => {
    const response = await fetch(`${BASE_URL}/virtual-labs/components/${id}`, {
      method: "PATCH",
      headers: {
        ...HEADERS,
        Authorization: token ? `Bearer ${token}` : "",
      },
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error("Failed to update lab component");
    return response.json();
  },

  delete: async (id: string, token?: string): Promise<void> => {
    const response = await fetch(`${BASE_URL}/virtual-labs/components/${id}`, {
      method: "DELETE",
      headers: {
        Authorization: token ? `Bearer ${token}` : "",
        "X-Firebase-AppCheck": "anandu",
      },
    });
    if (!response.ok) throw new Error("Failed to delete lab component");
  },
};
