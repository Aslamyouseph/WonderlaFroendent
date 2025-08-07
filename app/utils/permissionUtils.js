// Permission utility for checking page rights

export function getUser() {
  if (typeof window !== 'undefined') {
    const userStr = localStorage.getItem('user');
    if (userStr) return JSON.parse(userStr);
  }
  return null;
}

export function canEditPage(pageName) {
  const user = getUser();
  if (user && user.RoleID === 5) return true;
  if (!user || !user.UserRights) return false;
  const page = user.UserRights.find(r => r.Name === pageName);
  // Edit = 1 means can edit, 0 means cannot edit
  return page ? page.Edit === 1 : false;
}

export function canDeletePage(pageName) {
  const user = getUser();
  if (user && user.RoleID === 5) return true;
  if (!user || !user.UserRights) return false;
  const page = user.UserRights.find(r => r.Name === pageName);
  // IsDelete = 1 means can delete, 0 means cannot delete
  return page ? page.IsDelete === 1 : false;
}

// Add a function to refresh user rights in localStorage
export function refreshUserRights(newRights) {
  if (typeof window !== 'undefined') {
    const userStr = localStorage.getItem('user');
    if (userStr) {
      const user = JSON.parse(userStr);
      user.UserRights = newRights;
      localStorage.setItem('user', JSON.stringify(user));
    }
  }
} 