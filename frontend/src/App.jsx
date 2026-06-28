      {/* My Orders page - only for logged-in users */}
      <Route
        path="/orders"
        element={
          <ProtectedRoute>
            <Layout>
              <Orders />
            </Layout>
          </ProtectedRoute>
        }
      />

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
