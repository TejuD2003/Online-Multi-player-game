export default function Navbar() {
  const username = localStorage.getItem('username');
  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    window.location.href = '/login';
  };
  return (
    <div className="flex justify-between items-center p-4 bg-gray-800 text-white">
      <div className="font-bold flex items-center gap-4">
        <span>PlayTogether</span>
        {username && <span className="text-blue-400 font-medium text-sm">Welcome, {username}!</span>}
      </div>
      <button className="btn" onClick={logout}>Logout</button>
    </div>
  );
}