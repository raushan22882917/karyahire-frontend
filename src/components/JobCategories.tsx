import { Card, CardContent } from "@/components/ui/card";
import { ChevronRight, Briefcase, TrendingUp, Target, Users, Globe, Zap, Building2, DollarSign, Rocket } from "lucide-react";
import { useJobCounts } from "@/hooks/useJobCounts";
import { Link } from "react-router-dom";

const categories = [
  { 
    name: "Full Stack Development", 
    icon: <Briefcase className="h-6 w-6" />, 
    color: "bg-blue-50 text-blue-600 border-blue-200",
    route: "/jobs"
  },
  { 
    name: "Data Science", 
    icon: <TrendingUp className="h-6 w-6" />, 
    color: "bg-purple-50 text-purple-600 border-purple-200",
    route: "/jobs"
  },
  { 
    name: "Human Resource Management", 
    icon: <Users className="h-6 w-6" />, 
    color: "bg-pink-50 text-pink-600 border-pink-200",
    route: "/jobs"
  },
  { 
    name: "Digital Marketing", 
    icon: <Globe className="h-6 w-6" />, 
    color: "bg-orange-50 text-orange-600 border-orange-200",
    route: "/jobs"
  },
  { 
    name: "Electric Vehicle", 
    icon: <Zap className="h-6 w-6" />, 
    color: "bg-teal-50 text-teal-600 border-teal-200",
    route: "/jobs"
  },
  { 
    name: "UI/UX Design", 
    icon: <Target className="h-6 w-6" />, 
    color: "bg-pink-50 text-pink-600 border-pink-200",
    route: "/jobs"
  },
  { 
    name: "Product Management", 
    icon: <Users className="h-6 w-6" />, 
    color: "bg-green-50 text-green-600 border-green-200",
    route: "/jobs"
  },
  { 
    name: "Financial Modelling", 
    icon: <DollarSign className="h-6 w-6" />, 
    color: "bg-yellow-50 text-yellow-600 border-yellow-200",
    route: "/jobs"
  },
  { 
    name: "Supply Chain Logistics", 
    icon: <Building2 className="h-6 w-6" />, 
    color: "bg-gray-50 text-gray-600 border-gray-200",
    route: "/jobs"
  },
  { 
    name: "Banking Sales", 
    icon: <DollarSign className="h-6 w-6" />, 
    color: "bg-green-50 text-green-600 border-green-200",
    route: "/jobs"
  },
  { 
    name: "Software Testing", 
    icon: <Zap className="h-6 w-6" />, 
    color: "bg-teal-50 text-teal-600 border-teal-200",
    route: "/jobs"
  },
];

const jobTypes = [
  {
    name: "Full-Time Jobs",
    icon: <Briefcase className="h-6 w-6" />,
    color: "bg-blue-50 text-blue-600 border-blue-200",
    route: "/jobs"
  },
  {
    name: "Internships",
    icon: <Users className="h-6 w-6" />,
    color: "bg-green-50 text-green-600 border-green-200",
    route: "/internship"
  },
 


];

const JobCategories = () => {
  const { data: jobCounts, isLoading } = useJobCounts();

  return (
    <div>
      <div className="flex items-center mb-4">
        <h2 className="text-xl font-bold mr-2">Job Categories</h2>
        <span className="bg-blue-100 text-blue-700 text-xs font-semibold px-2 py-1 rounded">This week</span>
      </div>
      
      {/* Job Types Section */}
      <div className="mb-8">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Job Types</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {jobTypes.map((category, index) => (
            <Link key={index} to={category.route}>
              <Card className="group hover:shadow-xl transition-all duration-300 border-0 shadow-lg hover:-translate-y-1 cursor-pointer">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className={`p-3 rounded-xl ${category.color} group-hover:scale-110 transition-transform duration-300`}>
                      {category.icon}
                    </div>
                    <ChevronRight className="h-5 w-5 text-gray-400 group-hover:text-gray-600 group-hover:translate-x-1 transition-all" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">
                    {category.name}
                  </h3>
                  <div className="flex items-center gap-2 text-gray-600">
                    <Briefcase className="h-4 w-4" />
                    <span className="font-medium">
                      {isLoading ? 'Loading...' : 
                        category.name === "Full-Time Jobs" ? jobCounts?.jobs || 0 :
                        category.name === "Internships" ? jobCounts?.internships || 0 :

                        0
                      } open positions
                    </span>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </div>

      {/* Job Categories Section */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Job Categories</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories.map((category, index) => (
            <Link key={index} to={category.route}>
              <Card className="group hover:shadow-xl transition-all duration-300 border-0 shadow-lg hover:-translate-y-1 cursor-pointer">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className={`p-3 rounded-xl ${category.color} group-hover:scale-110 transition-transform duration-300`}>
                      {category.icon}
                    </div>
                    <ChevronRight className="h-5 w-5 text-gray-400 group-hover:text-gray-600 group-hover:translate-x-1 transition-all" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">
                    {category.name}
                  </h3>
                  <div className="flex items-center gap-2 text-gray-600">
                    <Briefcase className="h-4 w-4" />
                    <span className="font-medium">
                      {isLoading ? 'Loading...' : jobCounts?.jobs || 0} open positions
                    </span>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

export default JobCategories; 