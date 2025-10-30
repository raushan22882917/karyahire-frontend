
import { TrendingUp, Award, Clock, Globe } from "lucide-react";

const Stats = () => {
  const stats = [
    {
      icon: <TrendingUp className="h-8 w-8 text-blue-400" />,
      number: "85%",
      label: "Faster Job Placement",
      description: "Compared to traditional job portals"
    },
    {
      icon: <Award className="h-8 w-8 text-teal-400" />,
      number: "4.9/5",
      label: "Student Satisfaction",
      description: "Based on 5000+ reviews"
    },
    {
      icon: <Clock className="h-8 w-8 text-purple-400" />,
      number: "2 weeks",
      label: "Average Time to Hire",
      description: "From profile to placement"
    },
    {
      icon: <Globe className="h-8 w-8 text-green-400" />,
      number: "50+",
      label: "Cities Covered",
      description: "Across India and globally"
    }
  ];

  return (
    <section className="py-20 px-4 bg-slate-800/30">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Proven Results
          </h2>
          <p className="text-lg text-gray-300">
            Real impact on careers and student success
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {stats.map((stat, index) => (
            <div key={index} className="text-center group">
              <div className="mb-4 flex justify-center group-hover:scale-110 transition-transform duration-300">
                {stat.icon}
              </div>
              <div className="text-4xl md:text-5xl font-bold text-white mb-2">
                {stat.number}
              </div>
              <div className="text-lg font-semibold text-gray-200 mb-1">
                {stat.label}
              </div>
              <div className="text-sm text-gray-400">
                {stat.description}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Stats;
