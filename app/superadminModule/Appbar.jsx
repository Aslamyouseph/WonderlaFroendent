"use client";
import { useState, useEffect } from "react";
import Axioscall from "@/app/Service/Axioscall";

export default function Appbar({
   user,
   branch,
   branches,
   setBranch,
   setUser,
   toggleDrawer,
   isMobile,
}) {
   const [anchorEl, setAnchorEl] = useState(false);
   const [locations, setLocations] = useState([]);
   const [selectedLocation, setSelectedLocation] = useState(null);

   const handleMenu = () => {
     setAnchorEl((prev) => !prev);
   };

   const handleClose = () => {
     setAnchorEl(false);
   };

   const handleBranchChange = (event) => {
     const selectedBranchCode = event.target.value;
     setBranch(selectedBranchCode);
     const selectedBranchObj = branches.find(
       (b) => b.code === selectedBranchCode
     );
     if (user && selectedBranchObj) {
       setUser({
         ...user,
         BranchID: selectedBranchObj.id,
         BranchName: selectedBranchObj.name,
       });
     }
   };

   const handleLogout = () => {
     localStorage.clear();
     document.cookie = "token=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT;";
     window.location.href = "/login";
   };

   // Fetch and set locations and selectedLocation from GetLoginDetails
   useEffect(() => {
    const fetchLoginDetails = async () => {
      if (user?.ID) {
        try {
          const res = await Axioscall("GET", "GetLoginDetails", { UserId: user.ID });
          console.log("GetLoginDetails API response:", res);
          console.log("GetLoginDetails API response.data:", res?.data);
          if (res && res.data && res.data.user && res.data.user.UserBranchMapping) {
            setLocations(res.data.user.UserBranchMapping);
            // Set default selected location to the first location of the first branch
            const firstBranch = res.data.user.UserBranchMapping[0];
            if (firstBranch && firstBranch.UserLocationMapping.length > 0) {
              setSelectedLocation(firstBranch.UserLocationMapping[0]);
            }
          }
        } catch (error) {
          console.error("GetLoginDetails API error:", error);
        }
      }
    };
    fetchLoginDetails();
  }, [user]);

   const selectedBranchObj = branches.find(b => b.code === branch);
   const selectedBranchId = selectedBranchObj ? selectedBranchObj.id : null;
   // Find the branch mapping for the selected branch
   const branchMapping = locations.find(
     b => String(b.BranchID) === String(selectedBranchId)
   );
   // Get the locations for the selected branch
   const filteredLocations = branchMapping ? branchMapping.UserLocationMapping : [];

   return (
     <header className="fixed top-0 left-0 w-full z-50">
       <nav
         className="backdrop-blur-lg bg-gradient-to-tr 
from-yellow-400/90 to-yellow-500/80 shadow-lg border-b border-white/30 
px-2 sm:px-4 py-3 sm:py-5 flex flex-wrap items-center gap-y-2 gap-x-2 
md:gap-x-4"
         style={{ borderRadius: 0 }}
       >
         {/* Hamburger Menu - Show on all mobile sizes */}
         {(isMobile || window.innerWidth < 850) && (
           <button
             aria-label="menu"
             onClick={toggleDrawer(true)}
             className="mr-2 text-gray-800 bg-white/20 rounded-xl p-2 
transition-all hover:bg-white/30 hover:scale-105 max-[500px]:p-1"
           >
             <svg
               xmlns="http://www.w3.org/2000/svg"
               fill="none"
               viewBox="0 0 24 24"
               strokeWidth={1.5}
               stroke="currentColor"
               className="w-6 h-6"
             >
               <path
                 strokeLinecap="round"
                 strokeLinejoin="round"
                 d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5"
               />
             </svg>
           </button>
         )}

         <h1 className="flex-grow text-lg sm:text-2xl font-bold 
tracking-wide text-gray-800 select-none truncate min-w-[80px] 
max-[500px]:text-base max-[500px]:min-w-[40px]">
           Tool Management
         </h1>

         {/* Branch and Location Selectors - Only show on screens >= 850px */}
         <div className="hidden min-[850px]:flex flex-row items-center 
gap-2 md:gap-4 w-auto justify-end">
           {/* Branch Selector */}
           <div className="order-1 px-2 py-2 sm:px-3 sm:py-4 
min-w-[120px] sm:min-w-[160px] flex items-center rounded-2xl border 
border-white/20 bg-white/10 backdrop-blur-md shadow-lg mb-1 md:mb-0">
             <label
               htmlFor="branch-select"
               className="text-gray-800 text-xs sm:text-sm mr-2 font-medium"
             >
               Branch
             </label>
             <select
               id="branch-select"
               value={branch}
               onChange={handleBranchChange}
               className="bg-white/30 backdrop-blur-md border 
border-white/20 shadow-inner rounded-xl text-gray-800 text-xs 
sm:text-sm outline-none focus:ring-2 focus:ring-yellow-300 px-2 py-1 
transition-all duration-200"
               style={{ WebkitBackdropFilter: "blur(8px)" }}
             >
               {branches?.map((branchOption) => (
                 <option
                   key={branchOption.id}
                   value={branchOption.code}
                   className="text-gray-800 bg-white/80"
                 >
                   {branchOption.name}
                 </option>
               ))}
             </select>
           </div>
           {/* Location Selector */}
           <div className="order-2 px-2 py-2 sm:px-2 sm:py-4 
min-w-[120px] sm:min-w-[160px] flex items-center rounded-2xl border 
border-white/20 bg-white/10 backdrop-blur-md shadow-lg mb-1 md:mb-0">
             <label
               htmlFor="location-select"
               className="text-gray-800 text-xs sm:text-sm mr-2 font-medium"
             >
               Location
             </label>
             <select
               id="location-select"
               value={selectedLocation?.LocationId || ""}
               onChange={(e) => {
                 const selected = filteredLocations.find(loc => String(loc.LocationId) === e.target.value);
                 setSelectedLocation(selected);
                 window.location.reload(); // Hard reload to show updated location instantly
               }}
               className="bg-white/30 backdrop-blur-md border 
               border-white/20 shadow-inner rounded-xl text-gray-800 text-xs 
               sm:text-sm outline-none focus:ring-2 focus:ring-yellow-300 px-2 py-1 
               transition-all duration-200"
               style={{ WebkitBackdropFilter: "blur(8px)" }}
               key={filteredLocations.length}
             >
               {filteredLocations
                 .filter(loc => loc.LocationStatus !== 2)
                 .map((loc) => (
                   <option
                     key={loc.LocationId}
                     value={loc.LocationId}
                     className="text-gray-800 bg-white/80"
                   >
                     {loc.LocationName}
                   </option>
                 ))}
             </select>
           </div>
         </div>

         {/* User Menu - Always show */}
         <div className="relative flex items-center gap-2">
           <span className="text-gray-800 font-medium text-xs 
sm:text-sm truncate max-w-[80px] sm:max-w-[120px]">
             {user?.Name}
           </span>
           <button
             aria-label="account of current user"
             onClick={handleMenu}
             className="text-gray-900 rounded-full p-1 transition-all 
hover:bg-white/20 hover:scale-110"
           >
             <svg
               xmlns="http://www.w3.org/2000/svg"
               fill="none"
               viewBox="0 0 24 24"
               strokeWidth={1.5}
               stroke="currentColor"
               className="w-7 h-7"
             >
               <path
                 strokeLinecap="round"
                 strokeLinejoin="round"
                 d="M15.75 7.5a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 
0zM4.5 19.5a7.5 7.5 0 1115 0v.75a.75.75 0 01-.75.75h-13.5a.75.75 0 
01-.75-.75V19.5z"
               />
             </svg>
           </button>
           {anchorEl && (
             <div
               className="absolute right-0 top-10 min-w-[180px] 
sm:min-w-[200px] bg-white/80 backdrop-blur-lg rounded-xl shadow-xl 
border border-white/20 z-50 animate-fade-in"
               onMouseLeave={handleClose}
             >
               <div className="px-4 py-3 flex flex-col gap-1">
                 <span className="text-gray-800 font-semibold text-xs 
sm:text-base truncate">
                   {user?.Username}
                 </span>
                 <span className="inline-block bg-yellow-100 
text-yellow-800 text-xs font-semibold px-2 py-0.5 rounded">
                   {user?.RoleName}
                 </span>
               </div>
               <div className="border-t border-white/20 my-1" />
               <button
                 onClick={handleLogout}
                 className="w-full flex items-center px-4 py-2 
text-gray-800 hover:bg-yellow-100 transition-all text-xs sm:text-sm 
gap-2 rounded-b-xl"
               >
                 <svg
                   xmlns="http://www.w3.org/2000/svg"
                   fill="none"
                   viewBox="0 0 24 24"
                   strokeWidth={1.5}
                   stroke="currentColor"
                   className="w-5 h-5"
                 >
                   <path
                     strokeLinecap="round"
                     strokeLinejoin="round"
                     d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6A2.25 
2.25 0 005.25 5.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 
002.25-2.25V15m-6-3h12m0 0l-3-3m3 3l-3 3"
                   />
                 </svg>
                 Logout
               </button>
             </div>
           )}
         </div>
       </nav>
     </header>
   );
}