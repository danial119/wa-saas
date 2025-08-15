import React, { Suspense, lazy } from "react";
import Layout from "@/components/layout/Layout";

const SimpleDashboard = lazy(() => import("./SimpleDashboard"));

export default function Index() {
  return (
    <Layout>
      <Suspense
        fallback={
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
          </div>
        }
      >
        <SimpleDashboard />
      </Suspense>
    </Layout>
  );
}
