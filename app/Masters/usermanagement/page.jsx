// "use client";

// import React, { useState, useEffect, useContext } from "react";
// import {
//   FaPlus,
//   FaEdit,
//   FaTrash,
//   FaSearch,
//   FaTimes,
//   FaUserShield,
//   FaUser,
//   FaEnvelope,
//   FaPhone,
// } from "react-icons/fa";
// import { toast } from "react-hot-toast"; // Importing the toast function
// import axios from "axios";
// import { APIURL } from "@/config/config";
// import { canEditPage, canDeletePage } from "@/app/utils/permissionUtils";
// import { UserContext } from "../../context/UserContext";
// import ManageAccessRightsDialog from "./components/ManageAccessRightsDialog";
// import WonderlaLoader from "@/app/Components/Loader/WonderlaLoader";

// // Mock data
// const roles = {
//   admin: { name: "Administrator", color: "#f44336" },
//   storekeeper: { name: "Storekeeper", color: "#2196f3" },
//   supervisor: { name: "Supervisor", color: "#4caf50" },
// };

// const location = [
//   { code: "HQ", name: "Main Store" },
//   { code: "BR1", name: "Sub Store" },
// ];

// // Styling constants
// const styles = {
//   mainContainer: {
//     background: "linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)",
//     minHeight: "100vh",
//     padding: "24px",
//   },
//   headerCard: {
//     background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
//     color: "white",
//     marginBottom: "24px",
//     borderRadius: "16px",
//     boxShadow: "0 8px 32px rgba(0,0,0,0.1)",
//   },
//   searchCard: {
//     marginBottom: "24px",
//     borderRadius: "12px",
//     boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
//   },
//   tableCard: {
//     borderRadius: "12px",
//     boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
//     overflow: "hidden",
//   },
//   addButton: {
//     background: "linear-gradient(45deg, #ffd700 30%, #ffed4e 90%)",
//     color: "#333",
//     fontWeight: "bold",
//     borderRadius: "25px",
//     padding: "12px 24px",
//     boxShadow: "0 4px 15px rgba(255,215,0,0.3)",
//     border: "none",
//     textTransform: "none",
//     fontSize: "16px",
//     transition: "all 0.3s ease",
//   },
//   yellowButton: {
//     background: "#ffd700",
//     color: "#333",
//     fontWeight: "bold",
//     borderRadius: "20px",
//     padding: "8px 16px",
//     boxShadow: "0 2px 8px rgba(255,215,0,0.3)",
//     border: "none",
//     textTransform: "none",
//     transition: "all 0.3s ease",
//   },
//   statusActive: {
//     background: "linear-gradient(45deg, #4caf50 30%, #81c784 90%)",
//     color: "white",
//   },
//   statusInactive: {
//     background: "linear-gradient(45deg, #f44336 30%, #e57373 90%)",
//     color: "white",
//   },
// };

// // Initial form state
// const initialFormState = {
//   id: 0,
//   UserName: "",
//   fullName: "",
//   email: "",
//   mobile: "",
//   password: "",
//   role: "",
//   locationId: "",
//   branch: "",
//   isActive: true,
// };

// export default function UserManagementPage() {
//   const { user } = useContext(UserContext);
//   const { branches, selectedBranch } = useContext(UserContext);
//   const [users, setUsers] = useState([]);
//   const [openDialog, setOpenDialog] = useState(false);
//   const [openRightsDialog, setOpenRightsDialog] = useState(false);
//   const [formData, setFormData] = useState(initialFormState);
//   const [editMode, setEditMode] = useState(false);
//   const [selectedUser, setSelectedUser] = useState(null);
//   const [expandedModules, setExpandedModules] = useState([]);
//   const [auditLog, setAuditLog] = useState([]);
//   const [page, setPage] = useState(0);
//   const [rowsPerPage, setRowsPerPage] = useState(10);
//   const [filterText, setFilterText] = useState("");
//   const [loading, setLoading] = useState(true);
//   const [rolesList, setRolesList] = useState([]);
//   const [locationsList, setLocationsList] = useState([]);
//   const [deleteModalOpen, setDeleteModalOpen] = useState(false);
//   const [userToDelete, setUserToDelete] = useState(null);
//   const [errorModalOpen, setErrorModalOpen] = useState(false);
//   const [errorMessage, setErrorMessage] = useState("");
//   const [usernameError, setUsernameError] = useState("");
//   const [emailError, setEmailError] = useState("");

//   // Find the selected branch ID from the code
//   const branchObj = branches.find((b) => b.code === selectedBranch);
//   const selectedBranchId = branchObj ? branchObj.id : null;

//   // Fetch users from API
//   const fetchUsers = async () => {
//     setLoading(true);
//     try {
//       const params = selectedBranchId ? { BranchID: selectedBranchId } : {};
//       const res = await axios.get(`${APIURL}/GetAllUser`, { params });
//       let usersData = [];
//       if (Array.isArray(res.data?.data)) {
//         usersData = res.data.data.map((user) => ({
//           ID: Number(user.UserID) || 0, // Always use numeric UserID, fallback to 0
//           UserName: user.UserName,
//           UserName: user.UserName,
//           fullName: user.fullName,
//           email: user.Email,
//           mobile: user.Mobile,
//           role: user.RoleId, // you may want to map this to a string
//           branches:
//             user.UserBranchMapping?.map((b) => b.BranchName).join(", ") || "",
//           locations:
//             user.UserBranchMapping?.flatMap((b) =>
//               b.UserLocationMapping?.map((l) => l.LocationName)
//             ).join(", ") || "",
//           isActive: user.Status === 0, // true if Status is 0, false otherwise
//           raw: user, // keep the original for advanced use
//         }));
//       }
//       console.log("get all users", usersData);
//       console.log("Fetching users with params:", params);
//       console.log("API response:", res.data);

//       setUsers(usersData);
//     } catch (error) {
//       setUsers([]);
//       toast.error("Failed to fetch users", {
//         duration: 2000,
//         position: "top-right",
//       });
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     fetchUsers();
//   }, [selectedBranchId]);

//   //Api call for the role dropdown in the insertion modal
//   useEffect(() => {
//     const fetchRoles = async () => {
//       try {
//         const res = await axios.get(`${APIURL}/GetAllRoles`);
//         setRolesList(Array.isArray(res.data?.data) ? res.data.data : []);
//       } catch (error) {
//         setRolesList([]);
//         toast.error("Failed to fetch roles", {
//           duration: 2000,
//           position: "top-right",
//         });
//       }
//     };
//     fetchRoles();
//   }, []);

//   //Api call for the location dropdown in the insertion modal
//   useEffect(() => {
//     const fetchLocations = async () => {
//       try {
//         const res = await axios.get(`${APIURL}/GetAllLocation`, {
//           params: { BranchID: selectedBranchId },
//         });
//         setLocationsList(Array.isArray(res.data?.data) ? res.data.data : []);
//       } catch (error) {
//         setLocationsList([]);
//         toast.error("Failed to fetch locations", {
//           duration: 2000,
//           position: "top-right",
//         });
//       }
//     };
//     fetchLocations();
//   }, [selectedBranchId]);

//   // Filter users by selected branch, then by search
//   const filteredUsers = users
//     .filter((user) => {
//       if (!selectedBranchId) {
//         // Show all users with a branch or mapping
//         return (
//           (user.raw.UserBranchMapping &&
//             user.raw.UserBranchMapping.length > 0) ||
//           user.raw.BranchID
//         );
//       }
//       // Show if user has a mapping for the branch, or direct BranchID match
//       const hasMapping =
//         user.raw.UserBranchMapping &&
//         user.raw.UserBranchMapping.some((b) => b.BranchID === selectedBranchId);
//       const hasDirectBranch = user.raw.BranchID === selectedBranchId;
//       return hasMapping || hasDirectBranch;
//     })
//     .filter(
//       (user) =>
//         user.fullName?.toLowerCase().includes(filterText.toLowerCase()) ||
//         user.email?.toLowerCase().includes(filterText.toLowerCase()) ||
//         user.mobile?.includes(filterText) ||
//         (user.role + "").toLowerCase().includes(filterText.toLowerCase()) ||
//         user.branches?.toLowerCase().includes(filterText.toLowerCase()) ||
//         user.locations?.toLowerCase().includes(filterText.toLowerCase())
//     )
//     // Hide the superadmin row from all users except those with RoleID === 5
//     .filter((userRow) => {
//       if (userRow.raw.Username === "superadmin" || userRow.raw.ID === 1) {
//         return user && user.RoleID === 5;
//       }
//       return true;
//     });

//   console.log(
//     "User IDs:",
//     filteredUsers.map((u) => u.ID)
//   );

//   // Get role icon
//   const getRoleIcon = (role) => {
//     switch (role) {
//       case "admin":
//         return <FaUserShield />;
//       case "storekeeper":
//         return <FaUser />;
//       case "supervisor":
//         return <FaUserShield />;
//       default:
//         return <FaUser />;
//     }
//   };

//   // Handlers
//   const handleOpenDialog = () => {
//     setOpenDialog(true);
//     setEditMode(false);
//     setFormData({
//       ...initialFormState,
//       id: 0,
//       branch: selectedBranchId || "",
//       isActive: true,
//     });
//     setUsernameError("");
//     setEmailError("");
//   };

//   const handleCloseDialog = () => {
//     setOpenDialog(false);
//     setFormData(initialFormState);
//     setEditMode(false);
//     setUsernameError("");
//     setEmailError("");
//   };

//   const handleEdit = (user) => {
//     console.log("Edit user object:", user);
//     const newFormData = {
//       ...user,
//       id: user.raw.ID || 0,
//       ID: user.raw.ID || 0,
//       UserName: user.raw.UserName || user.UserName || "",
//       Name: user.raw.Name || user.fullName || "",
//       fullName: user.raw.Name || user.fullName || "",
//       email: user.raw.Email || user.email || "",
//       mobile: user.raw.Mobile || user.mobile || "",
//       role: user.raw.RoleId || user.role || "",
//       branch:
//         user.raw.UserBranchMapping?.[0]?.BranchID || user.raw.BranchID || "",
//       password: "********",
//       isActive: user.raw.Status === 0 || user.isActive,
//     };
//     console.log("FormData to be set:", newFormData);
//     setSelectedUser(user);
//     setFormData(newFormData);
//     setEditMode(true);
//     setOpenDialog(true);
//     setUsernameError("");
//     setEmailError("");
//   };

//   const handleDelete = async (user) => {
//     // Check if user is inactive
//     if (!user.isActive) {
//       setErrorMessage(`You cannot delete inactive user ${user.fullName}`);
//       setErrorModalOpen(true);
//       return;
//     }

//     setUserToDelete(user);
//     setDeleteModalOpen(true);
//   };

//   const confirmDelete = async () => {
//     try {
//       setLoading(true);
//       console.log("Deleting user:", userToDelete);
//       console.log("UserID being sent:", userToDelete.raw.ID);
//       await axios.post(`${APIURL}/DeleteUser`, { UserID: userToDelete.raw.ID });
//       toast.success("User deleted successfully!", {
//         duration: 2000,
//         position: "top-right",
//       });
//       fetchUsers();
//       setDeleteModalOpen(false);
//       setUserToDelete(null);
//     } catch (error) {
//       toast.error("Failed to delete user", {
//         duration: 2000,
//         position: "top-right",
//       });
//     } finally {
//       setLoading(false);
//     }
//   };

//   const cancelDelete = () => {
//     setDeleteModalOpen(false);
//     setUserToDelete(null);
//   };

//   const closeErrorModal = () => {
//     setErrorModalOpen(false);
//     setErrorMessage("");
//   };

//   const handleStatusChange = (userId, newStatus) => {
//     setUsers(
//       users.map((user) =>
//         user.id === userId
//           ? {
//               ...user,
//               isActive: newStatus,
//               lastModified: new Date().toISOString(),
//             }
//           : user
//       )
//     );
//     addAuditLog(
//       "UPDATE",
//       `User  ${userId} status changed to ${newStatus ? "Active" : "Inactive"}`
//     );
//   };

//   const addAuditLog = (action, description) => {
//     const newLog = {
//       id: Date.now(),
//       timestamp: new Date().toISOString(),
//       action,
//       description,
//       userId: selectedUser?.id,
//     };
//     setAuditLog([...auditLog, newLog]);
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     try {
//       setLoading(true);

//       // Validate username and email
//       const isUsernameValid = validateUsername(formData.UserName);
//       const isEmailValid = validateEmail(formData.email);
      
//       if (!isUsernameValid || !isEmailValid) {
//         setLoading(false);
//         return;
//       }

//       // Validate other required fields
//       if (!formData.fullName?.trim()) {
//         toast.error("Please enter a full name", {
//           duration: 3000,
//           position: "top-right",
//         });
//         setLoading(false);
//         return;
//       }
//       if (!formData.mobile?.trim()) {
//         toast.error("Please enter a mobile number", {
//           duration: 3000,
//           position: "top-right",
//         });
//         setLoading(false);
//         return;
//       }
//       if (!formData.role) {
//         toast.error("Please select a role", {
//           duration: 3000,
//           position: "top-right",
//         });
//         setLoading(false);
//         return;
//       }
//       if (!editMode && !formData.password?.trim()) {
//         toast.error("Please enter a password", {
//           duration: 3000,
//           position: "top-right",
//         });
//         setLoading(false);
//         return;
//       }

//       // Don't send password if it's the placeholder value in edit mode
//       const shouldSendPassword =
//         !editMode || (formData.password && formData.password !== "********");

//       const payload = {
//         UserID: Number(formData.id) || 0, // Try UserID instead of ID
//         Name: formData.Name.trim(),
//         Username: formData.UserName.trim(),
//         Email: formData.email.trim(),
//         Mobile: formData.mobile.trim(),
//         Password: shouldSendPassword ? formData.password : undefined,
//         BranchID: Number(formData.branch) || selectedBranchId,
//         RoleID: Number(formData.role),
//         Status: formData.isActive ? 0 : 2,
//       };

//       // Remove undefined values from payload
//       Object.keys(payload).forEach((key) => {
//         if (payload[key] === undefined) {
//           delete payload[key];
//         }
//       });

//       console.log("Payload being sent:", payload);
//       console.log("API URL:", `${APIURL}/InsertUser`);
//       console.log("Edit mode:", editMode);
//       console.log("Form data:", formData);
//       console.log("Selected branch ID:", selectedBranchId);

//       const response = await axios.post(`${APIURL}/InsertUser`, payload);
//       console.log("API Response:", response);
//       console.log("Response data:", response.data);
//       toast.success(
//         editMode ? "User updated successfully!" : "User created successfully!",
//         { duration: 2000, position: "top-right" }
//       );
//       fetchUsers();
//       handleCloseDialog();
//     } catch (error) {
//       console.error("Error saving user:", error);
//       console.error("Error response:", error.response);
//       console.error("Error message:", error.message);
//       console.error("Error config:", error.config);

//       if (error.response) {
//         const errorMessage =
//           error.response.data?.error ||
//           error.response.data?.message ||
//           error.response.data?.Message ||
//           error.response.data?.Error ||
//           error.response.data?.toString() ||
//           "Unknown server error";
        
//         console.error("Server error details:", error.response.data);
        
//         // Check for duplicate key constraint errors
//         if (errorMessage.includes("UNIQUE KEY constraint") || errorMessage.includes("duplicate key")) {
//           // Check if it's a username or email duplicate based on the duplicate value
//           const duplicateValue = errorMessage.match(/duplicate key value is \(([^)]+)\)/i);
          
//           if (duplicateValue && duplicateValue[1]) {
//             const value = duplicateValue[1];
            
//             // Check if the duplicate value is an email (contains @)
//             if (value.includes('@')) {
//               toast.error(`Email "${value}" is already exists, try another email`, {
//                 duration: 4000,
//                 position: "top-right",
//               });
//               setEmailError("Email already exists");
//             } else {
//               // If it's not an email, it's likely a username
//               toast.error(`Username "${value}" is already exists, try another username`, {
//                 duration: 4000,
//                 position: "top-right",
//               });
//               setUsernameError("Username already exists");
//             }
//           } else {
//             // Fallback: check error message content
//             if (errorMessage.toLowerCase().includes("username") || 
//                 errorMessage.toLowerCase().includes("user") ||
//                 errorMessage.includes("536C85E4796914DE")) {
//               toast.error(`Username "${formData.UserName}" is already exists, try another username`, {
//                 duration: 4000,
//                 position: "top-right",
//               });
//               setUsernameError("Username already exists");
//             } else if (errorMessage.toLowerCase().includes("email")) {
//               toast.error(`Email "${formData.email}" is already exists, try another email`, {
//                 duration: 4000,
//                 position: "top-right",
//               });
//               setEmailError("Email already exists");
//             } else {
//               // Generic duplicate error
//               toast.error("This record already exists. Please check your input.", {
//                 duration: 4000,
//                 position: "top-right",
//               });
//             }
//           }
//         } else {
//           // Other server errors
//           toast.error(
//             `Server error: ${error.response.status} - ${errorMessage}`,
//             { duration: 3000, position: "top-right" }
//           );
//         }
//       } else if (error.request) {
//         console.error("Network error - no response received");
//         toast.error("No response from server. Please check your connection.", {
//           duration: 3000,
//           position: "top-right",
//         });
//       } else {
//         console.error("Request setup error");
//         toast.error(`Request error: ${error.message}`, {
//           duration: 3000,
//           position: "top-right",
//         });
//       }
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleChangePage = (event, newPage) => {
//     setPage(newPage);
//   };

//   const handleChangeRowsPerPage = (event) => {
//     setRowsPerPage(parseInt(event.target.value, 10));
//     setPage(0);
//   };

//   const handleOpenRightsDialog = (user) => {
//     setSelectedUser(user);
//     setOpenRightsDialog(true);
//   };

//   const handleCloseRightsDialog = () => {
//     setOpenRightsDialog(false);
//     setSelectedUser(null);
//   };

//   const handleToggleExpand = (moduleId) => {
//     setExpandedModules((prev) =>
//       prev.includes(moduleId)
//         ? prev.filter((id) => id !== moduleId)
//         : [...prev, moduleId]
//     );
//   };

//   const handleRightsChange = (moduleId, permissionType) => {
//     // Implementation of handleRightsChange
//   };

//   // Validation functions
//   const validateUsername = (username) => {
//     if (!username.trim()) {
//       setUsernameError("Username is required");
//       return false;
//     }
    
//     // Check for duplicate username (excluding current user in edit mode)
//     const isDuplicate = users.some(user => 
//       user.UserName?.toLowerCase() === username.toLowerCase() && 
//       user.ID !== formData.id
//     );
    
//     if (isDuplicate) {
//       setUsernameError("Username already exists");
//       return false;
//     }
    
//     setUsernameError("");
//     return true;
//   };

//   const validateEmail = (email) => {
//     if (!email.trim()) {
//       setEmailError("Email is required");
//       return false;
//     }
    
//     // Basic email format validation
//     const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
//     if (!emailRegex.test(email)) {
//       setEmailError("Please enter a valid email address");
//       return false;
//     }
    
//     // Check for duplicate email (excluding current user in edit mode)
//     const isDuplicate = users.some(user => 
//       user.email?.toLowerCase() === email.toLowerCase() && 
//       user.ID !== formData.id
//     );
    
//     if (isDuplicate) {
//       setEmailError("Email already exists");
//       return false;
//     }
    
//     setEmailError("");
//     return true;
//   };

//   // Test function to debug API issues
//   // const testAPI = async () => {
//   //   try {
//   //     console.log('Testing API connection...');
//   //     const testResponse = await axios.get(`${APIURL}/GetAllRoles`);
//   //     console.log('API test successful:', testResponse.data);
//   //     toast.success('API connection successful', { duration: 2000, position: 'top-right' });
//   //   } catch (error) {
//   //     console.error('API test failed:', error);
//   //     toast.error('API connection failed', { duration: 2000, position: 'top-right' });
//   //   }
//   // };
//   if (loading) {
//     return (
//       <div className="flex justify-center items-center min-h-screen">
//         <WonderlaLoader />
//       </div>
//     );
//   }
//   return (
//     <div className="min-h-screen bg-gradient-to-br from-[#f5f7fa] to-[#c3cfe2] p-6 md:p-10">
//       {/* Header Card */}
//       <div className=" mt-5 bg-gradient-to-r from-indigo-500 to-purple-500 text-white mb-6 rounded-2xl shadow-lg px-8 py-6 flex flex-col sm:flex-row sm:items-center sm:justify-between">
//         <div>
//           <h1 className="text-3xl font-bold mb-1">User Management</h1>
//           <p className="opacity-90">Manage users, roles, and permissions</p>
//         </div>
//         <button
//           className="flex items-center gap-2 bg-gradient-to-r from-yellow-300 to-yellow-400 text-gray-800 font-bold rounded-full px-6 py-3 shadow-lg hover:scale-105 transition-all mt-4 sm:mt-0"
//           onClick={handleOpenDialog}
//         >
//           <FaPlus className="text-xl" />
//           Add New User
//         </button>
//       </div>

//       {/* Search Card */}
//       <div className="mb-6 rounded-xl shadow-md bg-white px-4 py-3 flex items-center">
//         <span className="text-gray-400 mr-2">
//           <FaSearch className="h-5 w-5" />
//         </span>
//         <input
//           type="text"
//           className="flex-1 outline-none border-none bg-transparent text-gray-700 placeholder-gray-400"
//           placeholder="Search users by name, email..."
//           value={filterText}
//           onChange={(e) => setFilterText(e.target.value)}
//         />
//       </div>

//       {/* Users Table Card */}
//       <div className="rounded-xl shadow-md bg-white overflow-x-auto">
//         <table className="min-w-full">
//           <thead>
//             <tr className="bg-gradient-to-r from-[#f8f9ff] to-[#e6f3ff]">
//               <th className="py-3 px-4 text-left font-bold text-gray-700">
//                 User
//               </th>
//               <th className="py-3 px-4 text-left font-bold text-gray-700">
//                 Contact
//               </th>
//               <th className="py-3 px-4 text-left font-bold text-gray-700">
//                 Role
//               </th>
//               <th className="py-3 px-4 text-left font-bold text-gray-700">
//                 Status
//               </th>
//               <th className="py-3 px-4 text-left font-bold text-gray-700">
//                 Access Rights
//               </th>
//               <th className="py-3 px-4 text-left font-bold text-gray-700">
//                 Actions
//               </th>
//             </tr>
//           </thead>
//           <tbody>
//             {filteredUsers
//               .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
//               .map((user, idx) => (
//                 <tr
//                   key={`${user.ID}-${idx}`}
//                   className="hover:bg-[#f5f7fa] transition-colors"
//                 >
//                   <td className="py-2 px-4 font-bold">{user.UserName}</td>
//                   <td className="py-2 px-4">
//                     <div className="flex flex-col gap-1">
//                       <div className="flex items-center gap-2">
//                         <FaEnvelope className="h-4 w-4 text-gray-400" />
//                         <span>{user.email}</span>
//                       </div>
//                       <div className="flex items-center gap-2">
//                         <FaPhone className="h-4 w-4 text-gray-400" />
//                         <span>{user.mobile}</span>
//                       </div>
//                     </div>
//                   </td>
//                   <td className="py-2 px-4">
//                     <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-gray-300 bg-gray-100 text-gray-700 text-xs font-semibold">
//                       <FaUser className="h-4 w-4 text-gray-400" />
//                       {user.role === 5
//                         ? "superadmin"
//                         : rolesList.find((r) => r.ID === user.role)?.RoleName || user.role}
//                     </span>
//                   </td>
//                   <td className="py-2 px-4">
//                     <span
//                       className={`inline-block font-bold rounded-xl px-4 py-1 text-xs text-white ${
//                         user.isActive
//                           ? "bg-gradient-to-r from-green-500 to-green-400"
//                           : "bg-gradient-to-r from-red-500 to-red-400"
//                       }`}
//                     >
//                       {user.isActive ? "Active" : "Inactive"}
//                     </span>
//                   </td>
//                   <td className="py-2 px-4">
//                     <button
//                       className="flex items-center gap-2 bg-yellow-400 hover:bg-yellow-500 text-gray-900 font-bold rounded-full px-4 py-1 shadow transition"
//                       onClick={() => handleOpenRightsDialog(user)}
//                       type="button"
//                     >
//                       <FaUserShield className="h-4 w-4" />
//                       Manage
//                     </button>
//                   </td>
//                   <td className="py-2 px-4">
//                     <div className="flex gap-2">
//                       {canEditPage("User Management") && (
//                         <button
//                           className="p-2 rounded-full bg-blue-100 hover:bg-blue-200 transition"
//                           onClick={() => handleEdit(user)}
//                           title="Edit User"
//                         >
//                           <FaEdit className="h-5 w-5 text-blue-600" />
//                         </button>
//                       )}
//                       {canDeletePage("User Management") && (
//                         <button
//                           className="p-2 rounded-full bg-red-100 hover:bg-red-200 transition"
//                           onClick={() => handleDelete(user)}
//                           title="Delete User"
//                         >
//                           <FaTrash className="h-5 w-5 text-red-600" />
//                         </button>
//                       )}
//                     </div>
//                   </td>
//                 </tr>
//               ))}
//           </tbody>
//         </table>
//         {/* Pagination */}
//         <div className="flex flex-col md:flex-row items-center justify-between border-t border-gray-200 bg-gray-50 px-4 py-2">
//           <div className="flex items-center space-x-2 my-2 md:my-0">
//             <span className="text-sm text-gray-600">Rows per page:</span>
//             <select
//               className="border rounded px-2 py-1 text-sm"
//               value={rowsPerPage}
//               onChange={handleChangeRowsPerPage}
//             >
//               {[5, 10, 25, 50].map((n) => (
//                 <option key={n} value={n}>
//                   {n}
//                 </option>
//               ))}
//             </select>
//           </div>
//           <div className="flex items-center space-x-2">
//             <button
//               className="px-2 py-1 rounded disabled:opacity-50"
//               onClick={() => setPage(0)}
//               disabled={page === 0}
//               aria-label="First Page"
//             >
//               {"<<"}
//             </button>
//             <button
//               className="px-2 py-1 rounded disabled:opacity-50"
//               onClick={() => setPage(page - 1)}
//               disabled={page === 0}
//               aria-label="Previous Page"
//             >
//               {"<"}
//             </button>
//             <span className="text-sm text-gray-600">
//               Page {filteredUsers.length === 0 ? 0 : page + 1} of{" "}
//               {Math.ceil(filteredUsers.length / rowsPerPage)}
//             </span>
//             <button
//               className="px-2 py-1 rounded disabled:opacity-50"
//               onClick={() => setPage(page + 1)}
//               disabled={
//                 page >= Math.ceil(filteredUsers.length / rowsPerPage) - 1
//               }
//               aria-label="Next Page"
//             >
//               {">"}
//             </button>
//             <button
//               className="px-2 py-1 rounded disabled:opacity-50"
//               onClick={() =>
//                 setPage(
//                   Math.max(0, Math.ceil(filteredUsers.length / rowsPerPage) - 1)
//                 )
//               }
//               disabled={
//                 page >= Math.ceil(filteredUsers.length / rowsPerPage) - 1
//               }
//               aria-label="Last Page"
//             >
//               {">>"}
//             </button>
//           </div>
//         </div>
//       </div>

//       {/* Add/Edit User Dialog */}
//       {openDialog && (
//         <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
//           <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl relative animate-fade-in">
//             <button
//               className="absolute top-3 right-3 text-gray-500 hover:text-red-500"
//               onClick={handleCloseDialog}
//               type="button"
//             >
//               <FaTimes className="h-5 w-5" />
//             </button>
//             <form onSubmit={handleSubmit} className="p-6">
//               <div className="text-center text-2xl font-bold mb-2">
//                 {editMode ? "Edit User" : "Add New User"}
//               </div>
//               <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
//                 <div>
//                   <label className="block text-sm font-medium mb-1">
//                     Branch
//                   </label>
//                   <input
//                     type="text"
//                     value={user?.BranchName || ""}
//                     disabled
//                     className="w-full rounded-md bg-gray-100 border border-gray-200 px-3 py-2"
//                   />
//                 </div>
//                 <div>
//                   <label className="block text-sm font-medium mb-1">
//                     User Name <span className="text-red-500">*</span>
//                   </label>
//                   <input
//                     type="text"
//                     value={formData.UserName || ""}
//                     onChange={(e) => {
//                       setFormData({ ...formData, UserName: e.target.value });
//                       if (usernameError) {
//                         validateUsername(e.target.value);
//                       }
//                     }}
//                     onBlur={(e) => validateUsername(e.target.value)}
//                     required
//                     className={`w-full rounded-md border px-3 py-2 ${
//                       usernameError ? 'border-red-500 bg-red-50' : 'border-gray-300'
//                     }`}
//                   />
//                   {usernameError && (
//                     <p className="text-red-500 text-xs mt-1">{usernameError}</p>
//                   )}
//                 </div>
//                 <div>
//                   <label className="block text-sm font-medium mb-1">
//                     Full Name <span className="text-red-500">*</span>
//                   </label>
//                   <input
//                     type="text"
//                     value={formData.Name || formData.fullName || ""}
//                     onChange={(e) =>
//                       setFormData({
//                         ...formData,
//                         Name: e.target.value,
//                         fullName: e.target.value,
//                       })
//                     }
//                     required
//                     className="w-full rounded-md border border-gray-300 px-3 py-2"
//                   />
//                 </div>
//                 <div>
//                   <label className="block text-sm font-medium mb-1">
//                     Email <span className="text-red-500">*</span>
//                   </label>
//                   <input
//                     type="email"
//                     value={formData.email || ""}
//                     onChange={(e) => {
//                       setFormData({ ...formData, email: e.target.value });
//                       if (emailError) {
//                         validateEmail(e.target.value);
//                       }
//                     }}
//                     onBlur={(e) => validateEmail(e.target.value)}
//                     required
//                     className={`w-full rounded-md border px-3 py-2 ${
//                       emailError ? 'border-red-500 bg-red-50' : 'border-gray-300'
//                     }`}
//                   />
//                   {emailError && (
//                     <p className="text-red-500 text-xs mt-1">{emailError}</p>
//                   )}
//                 </div>
//                 <div>
//                   <label className="block text-sm font-medium mb-1">
//                     Mobile <span className="text-red-500">*</span>
//                   </label>
//                   <input
//                     type="tel"
//                     value={formData.mobile || ""}
//                     onChange={(e) => {
//                       const value = e.target.value;
//                       // Only allow numeric input and limit to 10 digits
//                       if (/^\d{0,10}$/.test(value)) {
//                         setFormData({ ...formData, mobile: value });
//                       }
//                     }}
//                     required
//                     maxLength={10}
//                     className="w-full rounded-md border border-gray-300 px-3 py-2"
//                   />
//                 </div>
//                 <div>
//                   <label className="block text-sm font-medium mb-1">
//                     Password <span className="text-red-500">*</span>
//                   </label>
//                   <input
//                     type="password"
//                     value={formData.password}
//                     onChange={(e) =>
//                       setFormData({ ...formData, password: e.target.value })
//                     }
//                     required={!editMode}
//                     className="w-full rounded-md border border-gray-300 px-3 py-2"
//                   />
//                 </div>
//                 <div>
//                   <label className="block text-sm font-medium mb-1">
//                     Role <span className="text-red-500">*</span>
//                   </label>
//                   <select
//                     value={formData.role || ""}
//                     onChange={(e) =>
//                       setFormData({ ...formData, role: e.target.value })
//                     }
//                     required
//                     className="w-full rounded-md border border-gray-300 px-3 py-2"
//                   >
//                     <option value="">Select Role</option>
//                     {rolesList.map((role) => (
//                       <option key={role.ID} value={role.ID}>
//                         {role.RoleName}
//                       </option>
//                     ))}
//                   </select>
//                 </div>
//                 <div className="flex items-center mt-4 sm:mt-0">
//                   <label
//                     htmlFor="active-user"
//                     className="flex items-center cursor-pointer select-none"
//                   >
//                     <div className="relative">
//                       <input
//                         id="active-user"
//                         type="checkbox"
//                         checked={formData.isActive}
//                         onChange={(e) =>
//                           setFormData({
//                             ...formData,
//                             isActive: e.target.checked,
//                           })
//                         }
//                         className="sr-only"
//                       />
//                       <div
//                         className={`w-11 h-6 rounded-full transition-colors duration-200 ${
//                           formData.isActive ? "bg-green-400" : "bg-gray-300"
//                         }`}
//                       ></div>
//                       <div
//                         className={`absolute left-1 top-1 w-4 h-4 rounded-full bg-white shadow-md transform transition-transform duration-200 ${
//                           formData.isActive ? "translate-x-5" : ""
//                         }`}
//                       ></div>
//                     </div>
//                     <span className="ml-3 text-sm">Active User</span>
//                   </label>
//                 </div>
//               </div>
//               <div className="flex justify-center mt-6">
//                 <button
//                   type="submit"
//                   className="bg-yellow-400 hover:bg-yellow-500 text-gray-900 font-bold rounded-full px-6 py-2 shadow transition"
//                   disabled={loading}
//                 >
//                   {loading
//                     ? "Saving..."
//                     : editMode
//                     ? "Update User"
//                     : "Create User"}
//                 </button>
//               </div>
//             </form>
//           </div>
//         </div>
//       )}

//       {/* Rights Management Dialog */}
//       {openRightsDialog && (
//         <ManageAccessRightsDialog
//           open={openRightsDialog}
//           onClose={handleCloseRightsDialog}
//           selectedUser={selectedUser}
//           userRights={selectedUser?.raw?.UserRights || user?.UserRights || []}
//           expandedModules={expandedModules}
//           handleToggleExpand={handleToggleExpand}
//           handleRightsChange={handleRightsChange}
//         />
//       )}

//       {/* Delete Confirmation Modal */}
//       {deleteModalOpen && (
//         <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
//           <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md relative animate-fade-in">
//             <button
//               className="absolute top-3 right-3 text-gray-500 hover:text-red-500"
//               onClick={cancelDelete}
//               type="button"
//             >
//               <FaTimes className="h-5 w-5" />
//             </button>
//             <div className="p-6">
//               <div className="text-center text-xl font-bold mb-4 text-red-600">
//                 Confirm Deletion
//               </div>
//               <div className="text-center text-gray-600 mb-6">
//                 Are you sure you want to delete{" "}
//                 <span className="font-semibold">{userToDelete?.fullName}</span>?
//               </div>
//               <div className="flex justify-center gap-4">
//                 <button
//                   type="button"
//                   onClick={cancelDelete}
//                   className="px-6 py-2 border border-gray-300 rounded-full text-gray-700 hover:bg-gray-50 transition"
//                 >
//                   Cancel
//                 </button>
//                 <button
//                   type="button"
//                   onClick={confirmDelete}
//                   className="px-6 py-2 bg-red-600 hover:bg-red-700 text-white rounded-full transition"
//                 >
//                   Delete
//                 </button>
//               </div>
//             </div>
//           </div>
//         </div>
//       )}

//       {/* Error Message Modal */}
//       {errorModalOpen && (
//         <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
//           <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md relative animate-fade-in">
//             <button
//               className="absolute top-3 right-3 text-gray-500 hover:text-red-500"
//               onClick={closeErrorModal}
//               type="button"
//             >
//               <FaTimes className="h-5 w-5" />
//             </button>
//             <div className="p-6">
//               <div className="text-center text-xl font-bold mb-4 text-red-600">
//                 Cannot Delete User
//               </div>
//               <div className="text-center text-gray-600 mb-6">
//                 {errorMessage}
//               </div>
//               <div className="flex justify-center">
//                 <button
//                   type="button"
//                   onClick={closeErrorModal}
//                   className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-full transition"
//                 >
//                   OK
//                 </button>
//               </div>
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }












"use client";

import React, { useState, useEffect, useContext } from "react";
import {
  FaPlus,
  FaEdit,
  FaTrash,
  FaSearch,
  FaTimes,
  FaUserShield,
  FaUser,
  FaEnvelope,
  FaPhone,
} from "react-icons/fa";
import { toast } from "react-hot-toast"; // Importing the toast function
import axios from "axios";
import { APIURL } from "@/config/config";
import { canEditPage, canDeletePage } from "@/app/utils/permissionUtils";
import { UserContext } from "../../context/UserContext";
import ManageAccessRightsDialog from "./components/ManageAccessRightsDialog";
import WonderlaLoader from "@/app/Components/Loader/WonderlaLoader";
import Axioscall from "@/app/Service/Axioscall";

// Mock data
const roles = {
  admin: { name: "Administrator", color: "#f44336" },
  storekeeper: { name: "Storekeeper", color: "#2196f3" },
  supervisor: { name: "Supervisor", color: "#4caf50" },
};

const location = [
  { code: "HQ", name: "Main Store" },
  { code: "BR1", name: "Sub Store" },
];

// Styling constants
const styles = {
  mainContainer: {
    background: "linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)",
    minHeight: "100vh",
    padding: "24px",
  },
  headerCard: {
    background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
    color: "white",
    marginBottom: "24px",
    borderRadius: "16px",
    boxShadow: "0 8px 32px rgba(0,0,0,0.1)",
  },
  searchCard: {
    marginBottom: "24px",
    borderRadius: "12px",
    boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
  },
  tableCard: {
    borderRadius: "12px",
    boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
    overflow: "hidden",
  },
  addButton: {
    background: "linear-gradient(45deg, #ffd700 30%, #ffed4e 90%)",
    color: "#333",
    fontWeight: "bold",
    borderRadius: "25px",
    padding: "12px 24px",
    boxShadow: "0 4px 15px rgba(255,215,0,0.3)",
    border: "none",
    textTransform: "none",
    fontSize: "16px",
    transition: "all 0.3s ease",
  },
  yellowButton: {
    background: "#ffd700",
    color: "#333",
    fontWeight: "bold",
    borderRadius: "20px",
    padding: "8px 16px",
    boxShadow: "0 2px 8px rgba(255,215,0,0.3)",
    border: "none",
    textTransform: "none",
    transition: "all 0.3s ease",
  },
  statusActive: {
    background: "linear-gradient(45deg, #4caf50 30%, #81c784 90%)",
    color: "white",
  },
  statusInactive: {
    background: "linear-gradient(45deg, #f44336 30%, #e57373 90%)",
    color: "white",
  },
};

// Initial form state
const initialFormState = {
  id: 0,
  UserName: "",
  fullName: "",
  email: "",
  mobile: "",
  password: "",
  role: "",
  locationId: "",
  branch: "",
  isActive: true,
};

export default function UserManagementPage() {
  const { user } = useContext(UserContext);
  const { branches, selectedBranch } = useContext(UserContext);
  const [users, setUsers] = useState([]);
  const [openDialog, setOpenDialog] = useState(false);
  const [openRightsDialog, setOpenRightsDialog] = useState(false);
  const [formData, setFormData] = useState(initialFormState);
  const [editMode, setEditMode] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [expandedModules, setExpandedModules] = useState([]);
  const [auditLog, setAuditLog] = useState([]);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [filterText, setFilterText] = useState("");
  const [loading, setLoading] = useState(true);
  const [rolesList, setRolesList] = useState([]);
  const [locationsList, setLocationsList] = useState([]);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);
  const [errorModalOpen, setErrorModalOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [usernameError, setUsernameError] = useState("");
  const [emailError, setEmailError] = useState("");
  const [showPassword, setShowPassword] = useState(false);


  // Find the selected branch ID from the code
  const branchObj = branches.find((b) => b.code === selectedBranch);
  const selectedBranchId = branchObj ? branchObj.id : null;

  // Fetch users from API
  const fetchUsers = async () => {
    setLoading(true);
    try {
      const params = selectedBranchId ? { BranchID: selectedBranchId } : {};
      const res = await axios.get(`${APIURL}/GetAllUser`, { params });
      let usersData = [];
      if (Array.isArray(res.data?.data)) {
        usersData = res.data.data.map((user) => ({
          ID: Number(user.UserID) || 0, // Always use numeric UserID, fallback to 0
          UserName: user.UserName,
          UserName: user.UserName,
          fullName: user.fullName,
          email: user.Email,
          mobile: user.Mobile,
          role: user.RoleId, // you may want to map this to a string
          branches:
            user.UserBranchMapping?.map((b) => b.BranchName).join(", ") || "",
          locations:
            user.UserBranchMapping?.flatMap((b) =>
              b.UserLocationMapping?.map((l) => l.LocationName)
            ).join(", ") || "",
          isActive: user.Status === 0, // true if Status is 0, false otherwise
          raw: user, // keep the original for advanced use
        }));
      }
      console.log("get all users", usersData);
      console.log("Fetching users with params:", params);
      console.log("API response:", res.data);

      setUsers(usersData);
    } catch (error) {
      setUsers([]);
      toast.error("Failed to fetch users", {
        duration: 2000,
        position: "top-right",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [selectedBranchId]);

  //Api call for the role dropdown in the insertion modal
  useEffect(() => {
    const fetchRoles = async () => {
      try {
        const res = await axios.get(`${APIURL}/GetAllRoles`);
        setRolesList(Array.isArray(res.data?.data) ? res.data.data : []);
      } catch (error) {
        setRolesList([]);
        toast.error("Failed to fetch roles", {
          duration: 2000,
          position: "top-right",
        });
      }
    };
    fetchRoles();
  }, []);

  //Api call for the location dropdown in the insertion modal
  useEffect(() => {
    const fetchLocations = async () => {
       const params = { BranchID: selectedBranchId };
      try {
        const res = await Axioscall("GET",`GetAllLocation`, params);
        setLocationsList(Array.isArray(res.data?.data) ? res.data.data : []);
      } catch (error) {
        setLocationsList([]);
        toast.error("Failed to fetch locations", {
          duration: 2000,
          position: "top-right",
        });
      }
    };
    fetchLocations();
  }, [selectedBranchId]);

  // Filter users by selected branch, then by search
  const filteredUsers = users
    .filter((user) => {
      if (!selectedBranchId) {
        // Show all users with a branch or mapping
        return (
          (user.raw.UserBranchMapping &&
            user.raw.UserBranchMapping.length > 0) ||
          user.raw.BranchID
        );
      }
      // Show if user has a mapping for the branch, or direct BranchID match
      const hasMapping =
        user.raw.UserBranchMapping &&
        user.raw.UserBranchMapping.some((b) => b.BranchID === selectedBranchId);
      const hasDirectBranch = user.raw.BranchID === selectedBranchId;
      return hasMapping || hasDirectBranch;
    })
    .filter(
      (user) =>
        user.fullName?.toLowerCase().includes(filterText.toLowerCase()) ||
        user.email?.toLowerCase().includes(filterText.toLowerCase()) ||
        user.mobile?.includes(filterText) ||
        (user.role + "").toLowerCase().includes(filterText.toLowerCase()) ||
        user.branches?.toLowerCase().includes(filterText.toLowerCase()) ||
        user.locations?.toLowerCase().includes(filterText.toLowerCase())
    )
    // Hide the superadmin row from all users except those with RoleID === 5
    .filter((userRow) => {
      if (userRow.raw.Username === "superadmin" || userRow.raw.ID === 1) {
        return user && user.RoleID === 5;
      }
      return true;
    });

  console.log(
    "User IDs:",
    filteredUsers.map((u) => u.ID)
  );

  // Get role icon
  const getRoleIcon = (role) => {
    switch (role) {
      case "admin":
        return <FaUserShield />;
      case "storekeeper":
        return <FaUser />;
      case "supervisor":
        return <FaUserShield />;
      default:
        return <FaUser />;
    }
  };

  // Handlers
  const handleOpenDialog = () => {
    setOpenDialog(true);
    setEditMode(false);
    setFormData({
      ...initialFormState,
      id: 0,
      branch: selectedBranchId || "",
      isActive: true,
    });
    setUsernameError("");
    setEmailError("");
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setFormData(initialFormState);
    setEditMode(false);
    setUsernameError("");
    setEmailError("");
  };

  const handleEdit = (user) => {
    console.log("Edit user object:", user);
    const newFormData = {
      ...user,
      id: user.raw.ID || 0,
      ID: user.raw.ID || 0,
      UserName: user.raw.UserName || user.UserName || "",
      Name: user.raw.Name || user.fullName || "",
      fullName: user.raw.Name || user.fullName || "",
      email: user.raw.Email || user.email || "",
      mobile: user.raw.Mobile || user.mobile || "",
      role: user.raw.RoleId || user.role || "",
      branch:
        user.raw.UserBranchMapping?.[0]?.BranchID || user.raw.BranchID || "",
      password: "******",
      isActive: user.raw.Status === 0 || user.isActive,
    };
    console.log("FormData to be set:", newFormData);
    setSelectedUser(user);
    setFormData(newFormData);
    setEditMode(true);
    setOpenDialog(true);
    setUsernameError("");
    setEmailError("");
  };

  const handleDelete = async (user) => {
    // Check if user is inactive
    if (!user.isActive) {
      setErrorMessage(`You cannot delete inactive user ${user.fullName}`);
      setErrorModalOpen(true);
      return;
    }

    setUserToDelete(user);
    setDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    try {
      setLoading(true);
      console.log("Deleting user:", userToDelete);
      console.log("UserID being sent:", userToDelete.raw.ID);
      await axios.post(`${APIURL}/DeleteUser`, { UserID: userToDelete.raw.ID });
      toast.success("User deleted successfully!", {
        duration: 2000,
        position: "top-right",
      });
      fetchUsers();
      setDeleteModalOpen(false);
      setUserToDelete(null);
    } catch (error) {
      toast.error("Failed to delete user", {
        duration: 2000,
        position: "top-right",
      });
    } finally {
      setLoading(false);
    }
  };

  const cancelDelete = () => {
    setDeleteModalOpen(false);
    setUserToDelete(null);
  };

  const closeErrorModal = () => {
    setErrorModalOpen(false);
    setErrorMessage("");
  };

  const handleStatusChange = (userId, newStatus) => {
    setUsers(
      users.map((user) =>
        user.id === userId
          ? {
              ...user,
              isActive: newStatus,
              lastModified: new Date().toISOString(),
            }
          : user
      )
    );
    addAuditLog(
      "UPDATE",
      `User  ${userId} status changed to ${newStatus ? "Active" : "Inactive"}`
    );
  };

  const addAuditLog = (action, description) => {
    const newLog = {
      id: Date.now(),
      timestamp: new Date().toISOString(),
      action,
      description,
      userId: selectedUser?.id,
    };
    setAuditLog([...auditLog, newLog]);
  };

  const resetForm = () => {
  setFormData({
    id: "",
    Name: "",
    UserName: "",
    email: "",
    mobile: "",
    password: "",
    branch: "",
    role: "",
    isActive: true,
  });
  setUsernameError("");  // if used
  setEmailError("");     // if used
};

 const handleSubmit = async (e) => {
  e.preventDefault();
  try {
    setLoading(true);

    // Determine if password should be sent
    const shouldSendPassword =
      !editMode || (formData.password && formData.password !== "********");

    const payload = {
      UserID: Number(formData.id) || 0,
      Name: formData.Name?.trim(),
      Username: formData.UserName?.trim(),
      Email: formData.email?.trim(),
      Mobile: formData.mobile?.trim(),
      Password: shouldSendPassword ? formData.password : undefined,
      BranchID: Number(formData.branch) || selectedBranchId,
      RoleID: Number(formData.role),
      Status: formData.isActive ? 0 : 2,
    };

    // Remove undefined values
    Object.keys(payload).forEach((key) => {
      if (payload[key] === undefined) {
        delete payload[key];
      }
    });

    console.log("Payload being sent:", payload);
    const response = await Axioscall("POST", `InsertUser`, payload);
    console.log("API Response:", response);

    toast.success(
      editMode ? "User updated successfully!" : "User created successfully!",
      { duration: 2000, position: "top-center" }
    );
    fetchUsers();
    handleCloseDialog();
    resetForm();
  } catch (error) {
    console.error("Error saving user:", error);

    if (error.response) {
      const errorMessage =
        error.response.data?.error ||
        error.response.data?.message ||
        error.response.data?.Message ||
        error.response.data?.Error ||
        error.response.data?.toString() ||
        "Unknown server error";

      if (errorMessage.includes("UNIQUE KEY constraint") || errorMessage.includes("duplicate key")) {
        const duplicateValue = errorMessage.match(/duplicate key value is \(([^)]+)\)/i);
        if (duplicateValue && duplicateValue[1]) {
          const value = duplicateValue[1];
          if (value.includes('@')) {
            toast.error(`Email "${value}" already exists. Try another email.`, {
              duration: 4000,
              position: "top-right",
            });
          } else {
            toast.error(`Username "${value}" already exists. Try another username.`, {
              duration: 4000,
              position: "top-right",
            });
          }
        } else {
          toast.error("This record already exists. Please check your input.", {
            duration: 4000,
            position: "top-right",
          });
        }
      } else {
        toast.error(
          `Server error: ${error.response.status} - ${errorMessage}`,
          { duration: 3000, position: "top-right" }
        );
      }
    } else if (error.request) {
      toast.error("No response from server. Please check your connection.", {
        duration: 3000,
        position: "top-right",
      });
    } else {
      toast.error(`Request error: ${error.message}`, {
        duration: 3000,
        position: "top-right",
      });
    }
  } finally {
    setLoading(false);
  }
};


  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleOpenRightsDialog = (user) => {
    setSelectedUser(user);
    setOpenRightsDialog(true);
  };

  const handleCloseRightsDialog = () => {
    setOpenRightsDialog(false);
    setSelectedUser(null);
  };

  const handleToggleExpand = (moduleId) => {
    setExpandedModules((prev) =>
      prev.includes(moduleId)
        ? prev.filter((id) => id !== moduleId)
        : [...prev, moduleId]
    );
  };

  const handleRightsChange = (moduleId, permissionType) => {
    // Implementation of handleRightsChange
  };

  // Validation functions
  const validateUsername = (username) => {
    if (!username.trim()) {
      setUsernameError("Username is required");
      return false;
    }
    
    // Check for duplicate username (excluding current user in edit mode)
    const isDuplicate = users.some(user => 
      user.UserName?.toLowerCase() === username.toLowerCase() && 
      user.ID !== formData.id
    );
    
    if (isDuplicate) {
      setUsernameError("Username already exists");
      return false;
    }
    
    setUsernameError("");
    return true;
  };

  const validateEmail = (email) => {
    if (!email.trim()) {
      setEmailError("Email is required");
      return false;
    }
    
    // Basic email format validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setEmailError("Please enter a valid email address");
      return false;
    }
    
    // Check for duplicate email (excluding current user in edit mode)
    const isDuplicate = users.some(user => 
      user.email?.toLowerCase() === email.toLowerCase() && 
      user.ID !== formData.id
    );
    
    if (isDuplicate) {
      setEmailError("Email already exists");
      return false;
    }
    
    setEmailError("");
    return true;
  };

  // Test function to debug API issues
  // const testAPI = async () => {
  //   try {
  //     console.log('Testing API connection...');
  //     const testResponse = await axios.get(`${APIURL}/GetAllRoles`);
  //     console.log('API test successful:', testResponse.data);
  //     toast.success('API connection successful', { duration: 2000, position: 'top-right' });
  //   } catch (error) {
  //     console.error('API test failed:', error);
  //     toast.error('API connection failed', { duration: 2000, position: 'top-right' });
  //   }
  // };
  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <WonderlaLoader />
      </div>
    );
  }
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f5f7fa] to-[#c3cfe2] p-6 md:p-10">
      {/* Header Card */}
      <div className=" mt-5 bg-gradient-to-r from-indigo-500 to-purple-500 text-white mb-6 rounded-2xl shadow-lg px-8 py-6 flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold mb-1">User Management</h1>
          <p className="opacity-90">Manage users, roles, and permissions</p>
        </div>
        <button
          className="flex items-center gap-2 bg-gradient-to-r from-yellow-300 to-yellow-400 text-gray-800 font-bold rounded-full px-6 py-3 shadow-lg hover:scale-105 transition-all mt-4 sm:mt-0"
          onClick={handleOpenDialog}
        >
          <FaPlus className="text-xl" />
          Add New User
        </button>
      </div>

      {/* Search Card */}
      <div className="mb-6 rounded-xl shadow-md bg-white px-4 py-3 flex items-center">
        <span className="text-gray-400 mr-2">
          <FaSearch className="h-5 w-5" />
        </span>
        <input
          type="text"
          className="flex-1 outline-none border-none bg-transparent text-gray-700 placeholder-gray-400"
          placeholder="Search users by name, email..."
          value={filterText}
          onChange={(e) => setFilterText(e.target.value)}
        />
      </div>

      {/* Users Table Card */}
      <div className="rounded-xl shadow-md bg-white overflow-x-auto">
        <table className="min-w-full">
          <thead>
            <tr className="bg-gradient-to-r from-[#f8f9ff] to-[#e6f3ff]">
              <th className="py-3 px-4 text-left font-bold text-gray-700">
                User
              </th>
              <th className="py-3 px-4 text-left font-bold text-gray-700">
                Contact
              </th>
              <th className="py-3 px-4 text-left font-bold text-gray-700">
                Role
              </th>
              <th className="py-3 px-4 text-left font-bold text-gray-700">
                Status
              </th>
              <th className="py-3 px-4 text-left font-bold text-gray-700">
                Access Rights
              </th>
              <th className="py-3 px-4 text-left font-bold text-gray-700">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers
              .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
              .map((user, idx) => (
                <tr
                  key={`${user.ID}-${idx}`}
                  className="hover:bg-[#f5f7fa] transition-colors"
                >
                  <td className="py-2 px-4 font-bold">{user.UserName}</td>
                  <td className="py-2 px-4">
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-2">
                        <FaEnvelope className="h-4 w-4 text-gray-400" />
                        <span>{user.email}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <FaPhone className="h-4 w-4 text-gray-400" />
                        <span>{user.mobile}</span>
                      </div>
                    </div>
                  </td>
                  <td className="py-2 px-4">
                    <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-gray-300 bg-gray-100 text-gray-700 text-xs font-semibold">
                      <FaUser className="h-4 w-4 text-gray-400" />
                      {user.role === 5
                        ? "superadmin"
                        : rolesList.find((r) => r.ID === user.role)?.RoleName || user.role}
                    </span>
                  </td>
                  <td className="py-2 px-4">
                    <span
                      className={`inline-block font-bold rounded-xl px-4 py-1 text-xs text-white ${
                        user.isActive
                          ? "bg-gradient-to-r from-green-500 to-green-400"
                          : "bg-gradient-to-r from-red-500 to-red-400"
                      }`}
                    >
                      {user.isActive ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="py-2 px-4">
                    <button
                      className="flex items-center gap-2 bg-yellow-400 hover:bg-yellow-500 text-gray-900 font-bold rounded-full px-4 py-1 shadow transition"
                      onClick={() => handleOpenRightsDialog(user)}
                      type="button"
                    >
                      <FaUserShield className="h-4 w-4" />
                      Manage
                    </button>
                  </td>
                  <td className="py-2 px-4">
                    <div className="flex gap-2">
                      {canEditPage("User Management") && (
                        <button
                          className="p-2 rounded-full bg-blue-100 hover:bg-blue-200 transition"
                          onClick={() => handleEdit(user)}
                          title="Edit User"
                        >
                          <FaEdit className="h-5 w-5 text-blue-600" />
                        </button>
                      )}
                      {canDeletePage("User Management") && (
                        <button
                          className="p-2 rounded-full bg-red-100 hover:bg-red-200 transition"
                          onClick={() => handleDelete(user)}
                          title="Delete User"
                        >
                          <FaTrash className="h-5 w-5 text-red-600" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
        {/* Pagination */}
        <div className="flex flex-col md:flex-row items-center justify-between border-t border-gray-200 bg-gray-50 px-4 py-2">
          <div className="flex items-center space-x-2 my-2 md:my-0">
            <span className="text-sm text-gray-600">Rows per page:</span>
            <select
              className="border rounded px-2 py-1 text-sm"
              value={rowsPerPage}
              onChange={handleChangeRowsPerPage}
            >
              {[5, 10, 25, 50].map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </div>
          <div className="flex items-center space-x-2">
            <button
              className="px-2 py-1 rounded disabled:opacity-50"
              onClick={() => setPage(0)}
              disabled={page === 0}
              aria-label="First Page"
            >
              {"<<"}
            </button>
            <button
              className="px-2 py-1 rounded disabled:opacity-50"
              onClick={() => setPage(page - 1)}
              disabled={page === 0}
              aria-label="Previous Page"
            >
              {"<"}
            </button>
            <span className="text-sm text-gray-600">
              Page {filteredUsers.length === 0 ? 0 : page + 1} of{" "}
              {Math.ceil(filteredUsers.length / rowsPerPage)}
            </span>
            <button
              className="px-2 py-1 rounded disabled:opacity-50"
              onClick={() => setPage(page + 1)}
              disabled={
                page >= Math.ceil(filteredUsers.length / rowsPerPage) - 1
              }
              aria-label="Next Page"
            >
              {">"}
            </button>
            <button
              className="px-2 py-1 rounded disabled:opacity-50"
              onClick={() =>
                setPage(
                  Math.max(0, Math.ceil(filteredUsers.length / rowsPerPage) - 1)
                )
              }
              disabled={
                page >= Math.ceil(filteredUsers.length / rowsPerPage) - 1
              }
              aria-label="Last Page"
            >
              {">>"}
            </button>
          </div>
        </div>
      </div>

      {/* Add/Edit User Dialog */}
      {openDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl relative animate-fade-in">
            <button
              className="absolute top-3 right-3 text-gray-500 hover:text-red-500"
              onClick={handleCloseDialog}
              type="button"
            >
              <FaTimes className="h-5 w-5" />
            </button>
            <form onSubmit={handleSubmit} autoComplete="off" className="p-6">
              <div className="text-center text-2xl font-bold mb-2">
                {editMode ? "Edit User" : "Add New User"}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Branch
                  </label>
                  <input
                    type="text"
                    value={user?.BranchName || ""}
                    disabled
                    className="w-full rounded-md bg-gray-100 border border-gray-200 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">
                    User Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="no-auto-username"
                    autoComplete="new-username"
                    value={formData.UserName || ""}
                    onChange={(e) => {
                      setFormData({ ...formData, UserName: e.target.value });
                      if (usernameError) {
                        validateUsername(e.target.value);
                      }
                    }}
                    onBlur={(e) => validateUsername(e.target.value)}
                    required
                    className={`w-full rounded-md border px-3 py-2 ${
                      usernameError ? 'border-red-500 bg-red-50' : 'border-gray-300'
                    }`}
                  />
                  {usernameError && (
                    <p className="text-red-500 text-xs mt-1">{usernameError}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Full Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.Name || formData.fullName || ""}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        Name: e.target.value,
                        fullName: e.target.value,
                      })
                    }
                    required
                    className="w-full rounded-md border border-gray-300 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Email <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="email"
                    value={formData.email || ""}
                    onChange={(e) => {
                      setFormData({ ...formData, email: e.target.value });
                      if (emailError) {
                        validateEmail(e.target.value);
                      }
                    }}
                    onBlur={(e) => validateEmail(e.target.value)}
                    required
                    className={`w-full rounded-md border px-3 py-2 ${
                      emailError ? 'border-red-500 bg-red-50' : 'border-gray-300'
                    }`}
                  />
                  {emailError && (
                    <p className="text-red-500 text-xs mt-1">{emailError}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Mobile <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="tel"
                    value={formData.mobile || ""}
                    onChange={(e) => {
                      const value = e.target.value;
                      // Only allow numeric input and limit to 10 digits
                      if (/^\d{0,10}$/.test(value)) {
                        setFormData({ ...formData, mobile: value });
                      }
                    }}
                    required
                    maxLength={10}
                    className="w-full rounded-md border border-gray-300 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Password <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="password"
                    name="no-auto-password"
                    autoComplete="new-password"
                    value={formData.password}
                    onChange={(e) =>
                      setFormData({ ...formData, password: e.target.value })
                    }
                    required={!editMode}
                    className="w-full rounded-md border border-gray-300 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Role <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={formData.role || ""}
                    onChange={(e) =>
                      setFormData({ ...formData, role: e.target.value })
                    }
                    required
                    className="w-full rounded-md border border-gray-300 px-3 py-2"
                  >
                    <option value="">Select Role</option>
                    {rolesList.map((role) => (
                      <option key={role.ID} value={role.ID}>
                        {role.RoleName}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex items-center mt-4 sm:mt-0">
                  <label
                    htmlFor="active-user"
                    className="flex items-center cursor-pointer select-none"
                  >
                    <div className="relative">
                      <input
                        id="active-user"
                        type="checkbox"
                        checked={formData.isActive}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            isActive: e.target.checked,
                          })
                        }
                        className="sr-only"
                      />
                      <div
                        className={`w-11 h-6 rounded-full transition-colors duration-200 ${
                          formData.isActive ? "bg-green-400" : "bg-gray-300"
                        }`}
                      ></div>
                      <div
                        className={`absolute left-1 top-1 w-4 h-4 rounded-full bg-white shadow-md transform transition-transform duration-200 ${
                          formData.isActive ? "translate-x-5" : ""
                        }`}
                      ></div>
                    </div>
                    <span className="ml-3 text-sm">Active User</span>
                  </label>
                </div>
              </div>
              <div className="flex justify-center mt-6">
                <button
                  type="submit"
                  className="bg-yellow-400 hover:bg-yellow-500 text-gray-900 font-bold rounded-full px-6 py-2 shadow transition"
                  disabled={loading}
                >
                  {loading
                    ? "Saving..."
                    : editMode
                    ? "Update User"
                    : "Create User"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Rights Management Dialog */}
      {openRightsDialog && (
        <ManageAccessRightsDialog
          open={openRightsDialog}
          onClose={handleCloseRightsDialog}
          selectedUser={selectedUser}
          userRights={selectedUser?.raw?.UserRights || user?.UserRights || []}
          expandedModules={expandedModules}
          handleToggleExpand={handleToggleExpand}
          handleRightsChange={handleRightsChange}
        />
      )}

      {/* Delete Confirmation Modal */}
      {deleteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md relative animate-fade-in">
            <button
              className="absolute top-3 right-3 text-gray-500 hover:text-red-500"
              onClick={cancelDelete}
              type="button"
            >
              <FaTimes className="h-5 w-5" />
            </button>
            <div className="p-6">
              <div className="text-center text-xl font-bold mb-4 text-red-600">
                Confirm Deletion
              </div>
              <div className="text-center text-gray-600 mb-6">
                Are you sure you want to delete{" "}
                <span className="font-semibold">{userToDelete?.fullName}</span>?
              </div>
              <div className="flex justify-center gap-4">
                <button
                  type="button"
                  onClick={cancelDelete}
                  className="px-6 py-2 border border-gray-300 rounded-full text-gray-700 hover:bg-gray-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={confirmDelete}
                  className="px-6 py-2 bg-red-600 hover:bg-red-700 text-white rounded-full transition"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Error Message Modal */}
      {errorModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md relative animate-fade-in">
            <button
              className="absolute top-3 right-3 text-gray-500 hover:text-red-500"
              onClick={closeErrorModal}
              type="button"
            >
              <FaTimes className="h-5 w-5" />
            </button>
            <div className="p-6">
              <div className="text-center text-xl font-bold mb-4 text-red-600">
                Cannot Delete User
              </div>
              <div className="text-center text-gray-600 mb-6">
                {errorMessage}
              </div>
              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={closeErrorModal}
                  className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-full transition"
                >
                  OK
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

