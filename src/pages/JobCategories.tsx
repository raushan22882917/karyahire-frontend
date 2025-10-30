import JobCategories from "@/components/JobCategories";
import Navigation from "@/components/Navigation";

const JobCategoriesPage = () => (
  <div className="min-h-screen bg-background text-foreground">
    <Navigation />
    <section className="py-20 px-4 bg-background">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold mb-4">
            Explore Opportunities by Role
          </h2>
          <p className="text-xl max-w-2xl mx-auto">
            Find your perfect match across all major tech domains and industries
          </p>
        </div>
        <JobCategories />
      </div>
    </section>
  </div>
);

export default JobCategoriesPage; 