      {/* Farmer dashboard - only for farmers */}
      <Route
        path="/farmer"
        element={
          <RoleRoute roles={["farmer"]}>
            <Layout>
              <FarmerDashboard />
            </Layout>
          </RoleRoute>
        }
      />

      {/* Admin dashboard - only for admins */}
      <Route
        path="/admin"
        element={
          <RoleRoute roles={["admin"]}>
            <Layout>
              <AdminDashboard />
            </Layout>
          </RoleRoute>
        }
      />
