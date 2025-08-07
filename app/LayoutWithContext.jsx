"use client";
import { useState, useContext, useEffect } from "react";
import Sidebar from "./superadminModule/Sidebar";
import Appbar from "./superadminModule/Appbar";
import { UserContext } from "./context/UserContext";
import { APIURL } from "@/config/config";
import axios from "axios";
import { usePathname } from "next/navigation";

export default function LayoutWithContext({ children }) {
   const { user, setUser, branch, setBranch, branches, setBranches, 
selectedBranch, setSelectedBranch, locations, setLocations, 
selectedLocation, setSelectedLocation } = useContext(UserContext);
   const [drawerOpen, setDrawerOpen] = useState(false);
   const pathname = usePathname();
   const hideNav = pathname === "/login";

   const [openMenus, setOpenMenus] = useState({
     masters: false,
     transaction: false,
     reports: false,
   });
   const toggleMenu = (menu) => {
     setOpenMenus((prev) => ({
       ...prev,
       [menu]: !prev[menu],
     }));
   };

   const toggleDrawer = (open) => () => setDrawerOpen(open);

   useEffect(() => {
     if (!user) return;
     axios
       .get(`${APIURL}/GetAllBranches`)
       .then((res) => {
         const branchListRaw = Array.isArray(res.data?.data)
           ? res.data.data
           : res.data;
         // Filter branches based on user.UserBranchMapping
         let filteredBranches = branchListRaw;
         if (user.UserBranchMapping) {
           const allowedBranchIds = user.UserBranchMapping.map(b => 
b.BranchID);
           filteredBranches = branchListRaw.filter(b => 
allowedBranchIds.includes(b.ID));
         }
         const branchList = filteredBranches.map((b) => ({
           id: b.ID,
           code: b.BranchCode,
           name: b.BranchName,
         }));
         setBranches(branchList);
         // Set default selected branch if not set
         if (
           user &&
           user.BranchID &&
           (!selectedBranch || !branchList.some((b) => b.code === 
selectedBranch))
         ) {
           const userBranch = branchList.find((b) => b.id === user.BranchID);
           if (userBranch) {
             setSelectedBranch(userBranch.code);
             setUser({
               ...user,
               BranchName: userBranch.name,
             });
           }
         } else if (!selectedBranch && branchList.length > 0) {
           setSelectedBranch(branchList[0].code);
         }
       })
       .catch((err) => {
         setBranches([]);
       });
   }, [user]);

   // Set locations and selectedLocation when user or selectedBranch changes
   // (Removed: now handled in UserContext)

   return (
     <>
       {!hideNav && (
         <Appbar
           user={user}
           branch={selectedBranch}
           branches={branches}
           setBranch={setSelectedBranch}
           setUser={setUser}
           toggleDrawer={toggleDrawer}
           isMobile={true}
         />
       )}
       <div className="flex">
         {/* Sidebar Drawer (Tailwind version) */}
         {!hideNav && (
           <>
             {/* Overlay */}
             <div
               className={`fixed inset-0 z-40 bg-black/30 transition-opacity duration-300 ${drawerOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"}`}
               onClick={toggleDrawer(false)}
               aria-hidden="true"
             />
             {/* Sidebar */}
             <div
               className={`fixed top-0 left-0 z-50 h-full w-[300px] 
bg-white/15 backdrop-blur-2xl border border-white/20 rounded-none 
shadow-xl transition-transform duration-300 overflow-y-auto 
scrollbar-hide ${drawerOpen ? "translate-x-0" : "-translate-x-full"}`}
             >
               <Sidebar toggleDrawer={toggleDrawer} 
openMenus={openMenus} toggleMenu={toggleMenu} />
             </div>
           </>
         )}
         <main style={{ flex: 1, marginTop: !hideNav ? "64px" : 0 
}}>{children}</main>
       </div>
     </>
   );
}