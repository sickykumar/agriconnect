              {/* Farmers get a link to their dashboard */}
              {user.role === "farmer" && (
                <Link
                  to="/farmer"
                  className="text-gray-700 hover:text-brand-dark transition"
                >
                  Dashboard
                </Link>
              )}

              {/* Admins get a link to the admin dashboard */}
              {user.role === "admin" && (
                <Link
                  to="/admin"
                  className="text-gray-700 hover:text-brand-dark transition"
                >
                  Admin
                </Link>
              )}
