          {user ? (
            // Logged in: show the name and a logout button
            <>
              <Link
                to="/orders"
                className="text-gray-700 hover:text-brand-dark transition"
              >
                Orders
              </Link>

              {/* Farmers get a link to their dashboard */}
              {user.role === "farmer" && (
                <Link
                  to="/farmer"
                  className="text-gray-700 hover:text-brand-dark transition"
                >
                  Dashboard
                </Link>
              )}

              <span className="text-gray-600 text-sm hidden sm:inline">
                Hi, {user.name}
              </span>
              <button
                onClick={handleLogout}
                className="bg-brand text-white px-4 py-1.5 rounded-lg hover:bg-brand-dark transition"
              >
                Logout
              </button>
            </>
          ) : (