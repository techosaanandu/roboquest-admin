"use client";

import { useState } from "react";
import { Student } from "@/types";
import { Search, Filter, Mail, School as SchoolIcon, Star, TrendingUp, Upload, FileSpreadsheet, Loader2, X, Award, Flame, Calendar, Shield, BookOpen, Target, Briefcase, History, ArrowLeft, Power, UserMinus, UserCheck } from "lucide-react";
import * as XLSX from "xlsx";
import { studentApi } from "@/lib/api";

import { auth } from "@/lib/firebase";
import { useEffect } from "react";
import { BASE_URL } from "@/lib/api";

// Mock Data
const MOCK_STUDENTS: Student[] = [];

export default function StudentsPage() {
  const [students, setStudents] = useState<Student[]>(MOCK_STUDENTS);
  const [schoolsList, setSchoolsList] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterSchool, setFilterSchool] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);

  const fetchSchools = async () => {
    try {
      const idToken = await auth.currentUser?.getIdToken();
      const backendUrl = BASE_URL;

      const response = await fetch(`${backendUrl}/admin/schools`, {
        headers: {
          "Authorization": idToken ? `Bearer ${idToken}` : "",
          'X-Firebase-AppCheck': "anandu"
        }
      });

      const data = await response.json();
      console.log("Schools response data:", data);

      if (response.ok) {
        // Handle common backend structures: schools, data, or plain array
        const schools = data.schools || data.data || (Array.isArray(data) ? data : []);
        setSchoolsList(schools);
        console.log("Schools list:", schools);

        // Auto-select the first school if currently empty
        if (schools.length > 0 && !filterSchool) {
          const firstSchoolCode = typeof schools[0] === 'string' ? schools[0] : (schools[0].code || '');
          if (firstSchoolCode) {
            console.log("Defaulting to first school code:", firstSchoolCode);
            setFilterSchool(firstSchoolCode);
          }
        }
      } else {
        console.error("Failed to fetch schools. Status:", response.status, data);
      }
    } catch (error) {
      console.error("Fetch schools error:", error);
    }
  };

  const fetchStudents = async (schoolCode: string) => {
    try {
      if (!filterSchool) return;
      setIsLoading(true);
      const idToken = await auth.currentUser?.getIdToken();
      if (!idToken) return;

      const studentsData = await studentApi.getBySchool(schoolCode, idToken);
      setStudents(studentsData);
      console.log("Students data:", studentsData);
    } catch (error) {
      console.error("Fetch error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((user) => {
      if (user) {
        fetchSchools();
      } else {
        setIsLoading(false);
      }
    });
    return () => unsubscribe();
  }, []);



  useEffect(() => {
    // Only fetch if we have a school selected
    if (auth.currentUser && filterSchool) {
      fetchStudents(filterSchool);
    }
  }, [filterSchool]);

  const saveToDatabase = async (newStudents: Student[]) => {
    try {
      const idToken = await auth.currentUser?.getIdToken();
      if (!idToken) throw new Error("Authentication token not found. Please log in again.");

      const backendUrl = BASE_URL;

      const response = await fetch(`${backendUrl}/admin/students/add`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          'X-Firebase-AppCheck': "anandu",
          'Authorization': `Bearer ${idToken}`
        },
        body: JSON.stringify({ students: newStudents }),
      });
      console.log(response)

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || "Failed to save students to database");
      }

      alert(`Successfully saved ${newStudents.length} students to the database!`);
      // Refresh the list from database
      await fetchSchools();
      await fetchStudents(filterSchool);
    } catch (error: any) {
      console.error("Database save error:", error);
      alert(`Error saving to database: ${error.message}`);
    }
  };

  const handleToggleStatus = async (student: Student) => {
    const action = student.isActive ? "deactivate" : "activate";
    if (!confirm(`Are you sure you want to ${action} this student?`)) return;

    try {
      setIsLoading(true);
      if (!student.id) throw new Error("Student ID is missing. Cannot perform action.");

      const idToken = await auth.currentUser?.getIdToken();
      if (!idToken) throw new Error("Authentication token not found.");

      // Strictly passing database ID, role, and the target state
      await studentApi.updateStatus(student.id, student.role, idToken);

      // Update local state
      const updatedStudents = students.map(s =>
        s.id === student.id ? { ...s, isActive: !s.isActive } : s
      );
      setStudents(updatedStudents);

      if (selectedStudent?.id === student.id) {
        setSelectedStudent({ ...selectedStudent, isActive: !selectedStudent.isActive });
      }

      alert(`Student successfully ${action}d`);
    } catch (error: any) {
      console.error("Status update error:", error);
      alert(`Error: ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    const reader = new FileReader();
    reader.onload = async (evt) => {
      try {
        const bstr = evt.target?.result;
        const wb = XLSX.read(bstr, { type: "binary" });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const data = XLSX.utils.sheet_to_json(ws) as any[];

        const newStudents: any[] = data
          .map((row) => {
            // Helper to clean and normalize strings
            const clean = (val: any) => (val !== undefined && val !== null ? String(val).trim() : "");
            const toTitleCase = (str: string) => str.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());

            const firstName = toTitleCase(clean(row.FirstName || row.firstName));
            const admissionNumber = clean(row.admissionNumber || row.AdmissionNumber).toUpperCase();

            // Skip if critical data is missing
            if (!firstName || !admissionNumber) return null;

            return {
              firstName,
              middleName: toTitleCase(clean(row.MiddleName || row.middleName)),
              lastName: toTitleCase(clean(row.LastName || row.lastName)),
              admissionNumber,
              school: {
                name: clean(row.schoolName || row.SchoolName),
                code: clean(row.schoolCode || row.SchoolCode).toUpperCase(),
              },
              class: parseInt(row.Class || row.class || "0"),
              division: clean(row.division || row.dividion || row.Division).toUpperCase(),
              password: clean(row.password || row.Password),
            };
          })
          .filter(Boolean); // Remove null entries (skipped rows)

        if (newStudents.length === 0) {
          alert("No valid student data found. Please ensure Admission Number and First Name are provided.");
          return;
        }

        // 1. Save to Database
        await saveToDatabase(newStudents);

        // 2. Update local state to show them
        setStudents([...newStudents, ...students]);

      } catch (error) {
        console.error("Error parsing Excel file:", error);
        alert("Failed to parse Excel file. Please ensure it follows the correct format.");
      } finally {
        setIsUploading(false);
        e.target.value = "";
      }
    };
    reader.readAsBinaryString(file);
  };

  const filteredStudents = students.filter((student) => {
    const firstName = student.firstName || "";
    const lastName = student.lastName || "";
    const admNo = student.admissionNumber || "";
    const fullName = `${firstName} ${lastName}`.toLowerCase();
    const term = searchTerm.toLowerCase();

    return fullName.includes(term) || admNo.toLowerCase().includes(term);
  });

  return (
    <div className="flex flex-col h-[calc(100vh-130px)] overflow-hidden bg-gray-50/50 rounded-3xl">
      <div className="flex-1 min-h-0 flex flex-col p-4">
        {selectedStudent ? (
          <div className="flex-1 flex flex-col min-h-0 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Compact Navigation */}
            <div className="flex-none mb-4">
              <button
                onClick={() => setSelectedStudent(null)}
                className="group flex items-center gap-2 text-xs font-black text-gray-500 transition-colors hover:text-blue-600"
              >
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-white shadow-xs ring-1 ring-gray-200 transition-all group-hover:bg-blue-600 group-hover:text-white group-hover:ring-blue-600">
                  <ArrowLeft className="h-3 w-3" />
                </div>
                BACK
              </button>
            </div>

            <div className="flex-1 min-h-0 overflow-hidden flex flex-col rounded-3xl bg-white shadow-2xl ring-1 ring-gray-200">
              {/* High-Impact Mini-Header */}
              <div className="flex-none p-6 bg-linear-to-r from-blue-600 via-indigo-600 to-indigo-700 text-white shadow-lg">
                <div className="flex items-center gap-8">
                  <div className="relative">
                    <div className="h-20 w-20 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-3xl font-black text-white border-4 border-white/30 shadow-xl">
                      {selectedStudent.firstName?.[0]}{selectedStudent.lastName?.[0]}
                    </div>
                    <div className="absolute -bottom-1 -right-1 h-6 w-6 rounded-full border-2 border-white bg-green-500 shadow-md" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-1">
                      <h1 className="text-3xl font-black tracking-tight truncate">
                        {selectedStudent.firstName} {selectedStudent.lastName}
                      </h1>
                      <div className="rounded-full bg-white/20 px-3 py-0.5 text-[10px] font-black uppercase tracking-widest backdrop-blur-sm">
                        {selectedStudent.role}
                      </div>
                    </div>
                    <div className="flex items-center gap-4 text-white/70 text-[10px] font-bold uppercase tracking-widest">
                      <span className="flex items-center gap-1.5"><Shield className="h-3 w-3" /> ADM: {selectedStudent.admissionNumber}</span>
                      <div className="h-1 w-1 rounded-full bg-white/30" />
                      <span className="flex items-center gap-1.5"><SchoolIcon className="h-3 w-3" /> {selectedStudent.school?.name}</span>
                    </div>
                  </div>

                  {/* Dynamic Stats Strip */}
                  <div className="hidden xl:flex items-center gap-6">
                    {[
                      { label: 'Level', value: selectedStudent.level, icon: Award, color: 'text-yellow-400' },
                      { label: 'Points', value: selectedStudent.points?.toLocaleString(), icon: Star, color: 'text-blue-300' },
                      { label: 'Streak', value: `${selectedStudent.streakDays}d`, icon: Flame, color: 'text-orange-400' },
                    ].map((stat, i) => (
                      <div key={i} className="flex items-center gap-3 pl-6 border-l border-white/10 first:border-0">
                        <div className={`p-2 rounded-xl bg-white/10 ${stat.color}`}>
                          <stat.icon className="h-5 w-5" />
                        </div>
                        <div>
                          <div className="text-[10px] font-black uppercase tracking-widest text-white/50">{stat.label}</div>
                          <div className="text-lg font-black leading-none">{stat.value}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Dashboard Grid - Fit to Frame */}
              <div className="flex-1 p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-0 overflow-hidden">
                {/* Academic Content */}
                <div className="lg:col-span-8 flex flex-col gap-6 min-h-0">
                  <div className="flex-1 min-h-0 flex flex-col bg-gray-50/50 rounded-2xl p-5 border border-gray-100">
                    <h3 className="flex-none flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 mb-4">
                      <BookOpen className="h-4 w-4 text-blue-600" />
                      Academic Mastery
                    </h3>
                    <div className="flex-1 overflow-y-auto custom-scrollbar-hide pr-2 grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {selectedStudent.enrolledCourses?.map((course, idx) => (
                        <div key={idx} className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
                          <div className="text-xs font-black text-gray-800 mb-2 truncate">{course.courseId}</div>
                          <div className="flex items-center gap-3">
                            <div className="flex-1 h-1.5 rounded-full bg-gray-100 overflow-hidden">
                              <div className="h-full bg-indigo-600 rounded-full" style={{ width: `${course.progress}%` }} />
                            </div>
                            <span className="text-[10px] font-black text-indigo-600">{course.progress}%</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex-1 min-h-0 flex flex-col bg-gray-50/50 rounded-2xl p-5 border border-gray-100">
                    <h3 className="flex-none flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 mb-4">
                      <Target className="h-4 w-4 text-orange-600" />
                      Active Missions
                    </h3>
                    <div className="flex-1 overflow-y-auto custom-scrollbar-hide space-y-2">
                      {selectedStudent.activeMissions?.map((mission, idx) => (
                        <div key={idx} className="flex items-center justify-between bg-white rounded-xl p-3 shadow-sm border border-gray-100">
                          <div className="flex items-center gap-3">
                            <div className="h-8 w-8 rounded-lg bg-orange-50 flex items-center justify-center">
                              <Target className="h-4 w-4 text-orange-600" />
                            </div>
                            <span className="text-xs font-bold text-gray-700">{mission.title}</span>
                          </div>
                          <span className="text-xs font-black text-orange-600">{mission.progress}%</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Status & Inventory */}
                <div className="lg:col-span-4 flex flex-col gap-6 min-h-0">
                  <div className="flex-none bg-indigo-900 rounded-2xl p-5 text-white shadow-xl">
                    <div className="flex items-center justify-between mb-1">
                      <div className="text-[10px] font-black uppercase tracking-widest text-indigo-300">Grade Enrollment</div>
                      <button
                        onClick={() => handleToggleStatus(selectedStudent)}
                        className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-[10px] font-black uppercase transition-all ${selectedStudent.isActive
                          ? 'bg-red-500/20 text-red-400 hover:bg-red-500 hover:text-white'
                          : 'bg-green-500/20 text-green-400 hover:bg-green-500 hover:text-white'
                          }`}
                      >
                        {selectedStudent.isActive ? (
                          <>
                            <UserMinus className="h-3 w-3" />
                            <span className="hidden sm:inline">Deactivate</span>
                            <span className="sm:hidden">OFF</span>
                          </>
                        ) : (
                          <>
                            <UserCheck className="h-3 w-3" />
                            <span className="hidden sm:inline">Activate</span>
                            <span className="sm:hidden">ON</span>
                          </>
                        )}
                      </button>
                    </div>
                    <div className="text-2xl font-black">Level {selectedStudent.class}-{selectedStudent.division}</div>
                    <div className="mt-3 pt-3 border-t border-white/10 flex items-center justify-between">
                      <div className="text-[10px] font-bold text-indigo-100/70">JOINED {new Date(selectedStudent.createdAt).toLocaleDateString()}</div>
                      <div className={`text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full ${selectedStudent.isActive ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                        {selectedStudent.isActive ? 'Active' : 'Deactivated'}
                      </div>
                    </div>
                  </div>

                  <div className="flex-1 min-h-0 flex flex-col bg-purple-50/50 rounded-2xl p-5 border border-purple-100">
                    <h3 className="flex-none flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-purple-600 mb-4">
                      <Briefcase className="h-4 w-4" />
                      Student Inventory
                    </h3>
                    <div className="flex-1 overflow-y-auto custom-scrollbar-hide grid grid-cols-2 gap-2">
                      {selectedStudent.inventory?.map((item, idx) => (
                        <div key={idx} className="bg-white rounded-xl p-3 shadow-xs border border-purple-100">
                          <div className="text-[9px] font-black text-gray-400 uppercase truncate">{item.itemId}</div>
                          <div className="text-base font-black text-purple-600">×{item.quantity}</div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {selectedStudent.bio && (
                    <div className="flex-none bg-blue-50/50 rounded-2xl p-5 border border-blue-100">
                      <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-blue-600 mb-2">Student Bio</h3>
                      <p className="text-xs font-medium text-blue-900/60 italic leading-relaxed line-clamp-3">
                        "{selectedStudent.bio}"
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col min-h-0 space-y-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Students</h1>
                <p className="text-gray-500">Track student progress, levels, and school data</p>
              </div>

              <div className="flex items-center gap-3">
                <label className={`flex cursor-pointer items-center gap-2 rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white transition-all hover:bg-green-700 ${isUploading ? 'opacity-70 pointer-events-none' : ''}`}>
                  <FileSpreadsheet className="h-4 w-4" />
                  <span className="hidden sm:inline">{isUploading ? "Importing..." : "Import Students"}</span>
                  <span className="sm:hidden">{isUploading ? "..." : "Import"}</span>
                  <input
                    type="file"
                    className="hidden"
                    accept=".xlsx, .xls, .csv"
                    onChange={handleFileUpload}
                    disabled={isUploading}
                  />
                </label>
              </div>
            </div>

            <div className="flex flex-col gap-4 rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:flex-row">
              <div className="flex flex-1 items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2">
                <Search className="h-5 w-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search by name or admission no..."
                  className="flex-1 bg-transparent outline-none text-sm"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <div className="flex items-center gap-2">
                <Filter className="h-5 w-5 text-gray-400" />
                <select
                  className="w-full sm:w-auto rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 outline-none text-sm disabled:opacity-50"
                  value={filterSchool}
                  onChange={(e) => setFilterSchool(e.target.value)}
                  disabled={schoolsList.length === 0}
                >
                  {schoolsList.map((school, index) => {
                    const name = typeof school === 'string' ? school : (school.name || '');
                    const code = typeof school === 'string' ? school : (school.code || name);
                    return name ? (
                      <option key={`${code}-${index}`} value={code}>{name}</option>
                    ) : null;
                  })}
                </select>
              </div>
            </div>

            <div className="flex-1 min-h-0 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm flex flex-col">
              <div className="flex-1 overflow-auto custom-scrollbar">
                <div className="min-w-[800px]">
                  <table className="w-full text-left text-sm text-gray-500">
                    <thead className="bg-gray-50 text-xs uppercase text-gray-700 sticky top-0 z-10">
                      <tr>
                        <th className="whitespace-nowrap px-6 py-4 font-black">Student Info</th>
                        <th className="whitespace-nowrap px-6 py-4 font-black">Admission No</th>
                        <th className="whitespace-nowrap px-6 py-4 font-black">School</th>
                        <th className="whitespace-nowrap px-6 py-4 font-black">Class & Division</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {isLoading ? (
                        <tr>
                          <td colSpan={4} className="px-6 py-12 text-center text-gray-500">
                            <div className="flex flex-col items-center gap-2">
                              <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
                              <p>Loading students...</p>
                            </div>
                          </td>
                        </tr>
                      ) : filteredStudents.length === 0 ? (
                        <tr>
                          <td colSpan={4} className="px-6 py-8 text-center text-gray-500">
                            No students found matching your criteria.
                          </td>
                        </tr>
                      ) : (
                        filteredStudents.map((student) => (
                          <tr
                            key={student.id || student.admissionNumber}
                            className="hover:bg-gray-50 cursor-pointer transition-all duration-200"
                            onClick={() => setSelectedStudent(student)}
                          >
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-600">
                                  {student.firstName?.[0]}{student.lastName?.[0]}
                                </div>
                                <div>
                                  <div className="font-medium text-gray-900">{student.firstName} {student.lastName}</div>
                                  <div className="text-xs text-gray-500">{student.admissionNumber}</div>
                                </div>
                              </div>
                            </td>
                            <td className="whitespace-nowrap px-6 py-4 font-mono text-gray-600">
                              {student.admissionNumber}
                            </td>
                            <td className="whitespace-nowrap px-6 py-4">
                              <div className="flex items-center gap-2">
                                <SchoolIcon className="h-4 w-4 text-gray-400" />
                                <span>{student.school?.name || "N/A"}</span>
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-2">
                                <span className="inline-flex items-center rounded-md bg-indigo-50 px-2 py-1 text-sm font-medium text-indigo-700 ring-1 ring-inset ring-indigo-700/10">
                                  Class {student.class}
                                </span>
                                <span className="inline-flex items-center rounded-md bg-purple-50 px-2 py-1 text-sm font-medium text-purple-700 ring-1 ring-inset ring-purple-700/10">
                                  Div {student.division}
                                </span>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
