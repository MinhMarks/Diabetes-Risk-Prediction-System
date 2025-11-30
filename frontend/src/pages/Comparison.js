import { Card, CardContent } from "../components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { motion } from 'framer-motion';

const performanceData = [
  { metric: 'Accuracy', SVM: 0.867, SVMScratch: 0.883, DecisionTree: 0.952, DecisionTreeScratch: 0.957, XGBoost: 0.968, XGBoostScratch: 0.973, LightGBM: 0.968 },
  { metric: 'Precision', SVM: 0.879, SVMScratch: 0.884, DecisionTree: 0.985, DecisionTreeScratch: 0.985, XGBoost: 1, XGBoostScratch: 1, LightGBM: 1 },
  { metric: 'Recall', SVM: 0.773, SVMScratch: 0.813, DecisionTree: 0.893, DecisionTreeScratch: 0.906, XGBoost: 0.92, XGBoostScratch: 0.933, LightGBM: 0.92},
  { metric: 'F1 Score', SVM: 0.822, SVMScratch: 0.847, DecisionTree: 0.937, DecisionTreeScratch: 0.944, XGBoost: 0.958, XGBoostScratch: 0.965, LightGBM: 0.958},
];

const timeData = [
  { metric: 'Time (s)', SVM: 0.1004, SVMScratch: 1.452, DecisionTree: 0.03, DecisionTreeScratch: 3.8, XGBoost: 0.3, XGBoostScratch: 101, LightGBM: 0.0004},
];

export default function Comparison() {
  return (
    <div className="p-6 md:p-10">
      <motion.h1 
        initial={{ opacity: 0, y: -20 }} 
        animate={{ opacity: 1, y: 0 }} 
        transition={{ duration: 0.5 }}
        className="text-3xl md:text-4xl font-bold mb-6 text-center text-blue-600"
      >
        📊 Model Performance Comparison
      </motion.h1>

      <Tabs defaultValue="doctor" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="doctor">Doctor</TabsTrigger>
          <TabsTrigger value="patient">Patient</TabsTrigger>
        </TabsList>

        <TabsContent value="doctor">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }} 
            animate={{ opacity: 1, scale: 1 }} 
            transition={{ delay: 0.3, duration: 0.4 }}
            className="grid grid-cols-1 md:grid-cols-2 gap-6"
          >
            <Card className="rounded-2xl shadow-lg">
              <CardContent className="p-4">
                <h2 className="text-xl font-semibold text-center mb-2">📈 Bar Chart Overview (Performance - Doctor)</h2>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={performanceData}>
                    <XAxis dataKey="metric" />
                    <YAxis domain={[0, 1]} />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="SVM" fill="#3b82f6" radius={[8, 8, 0, 0]} />
                    <Bar dataKey="SVMScratch" fill="#60a5fa" radius={[8, 8, 0, 0]} />
                    <Bar dataKey="DecisionTree" fill="#10b981" radius={[8, 8, 0, 0]} />
                    <Bar dataKey="DecisionTreeScratch" fill="#34d399" radius={[8, 8, 0, 0]} />
                    <Bar dataKey="XGBoost" fill="#f97316" radius={[8, 8, 0, 0]} />
                    <Bar dataKey="XGBoostScratch" fill="#fb923c" radius={[8, 8, 0, 0]} />
                    <Bar dataKey="LightGBM" fill="#8b5cf6" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card className="rounded-2xl shadow-lg">
              <CardContent className="p-4">
                <h2 className="text-xl font-semibold text-center mb-2">📈 Bar Chart Overview (Time - Doctor)</h2>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={timeData}>
                    <XAxis dataKey="metric" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="SVM" fill="#3b82f6" radius={[8, 8, 0, 0]} />
                    <Bar dataKey="SVMScratch" fill="#60a5fa" radius={[8, 8, 0, 0]} />
                    <Bar dataKey="DecisionTree" fill="#10b981" radius={[8, 8, 0, 0]} />
                    <Bar dataKey="DecisionTreeScratch" fill="#34d399" radius={[8, 8, 0, 0]} />
                    <Bar dataKey="XGBoost" fill="#f97316" radius={[8, 8, 0, 0]} />
                    <Bar dataKey="XGBoostScratch" fill="#fb923c" radius={[8, 8, 0, 0]} />
                    <Bar dataKey="LightGBM" fill="#8b5cf6" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card className="rounded-2xl shadow-lg col-span-2">
              <CardContent className="p-4">
                <h2 className="text-xl font-semibold text-center mb-2">📋 Performance Table (Doctor)</h2>
                <table className="w-full text-center border-collapse">
                  <thead>
                    <tr className="bg-gray-100">
                      <th className="border p-2">Metric</th>
                      <th className="border p-2">SVM</th>
                      <th className="border p-2">SVM Scratch</th>
                      <th className="border p-2">Decision Tree</th>
                      <th className="border p-2">Decision Tree Scratch</th>
                      <th className="border p-2">XGBoost</th>
                      <th className="border p-2">XGBoost Scratch</th>
                      <th className="border p-2">LightGBM</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[...performanceData, ...timeData].map((row, i) => (
                      <tr key={i} className="hover:bg-gray-50">
                        <td className="border p-2 font-medium">{row.metric}</td>
                        <td className="border p-2">{row.metric === 'Time (s)' ? row.SVM.toFixed(4) : (row.SVM * 100).toFixed(2)}%</td>
                        <td className="border p-2">{row.metric === 'Time (s)' ? row.SVMScratch.toFixed(4) : (row.SVMScratch * 100).toFixed(2)}%</td>
                        <td className="border p-2">{row.metric === 'Time (s)' ? row.DecisionTree.toFixed(4) : (row.DecisionTree * 100).toFixed(2)}%</td>
                        <td className="border p-2">{row.metric === 'Time (s)' ? row.DecisionTreeScratch.toFixed(4) : (row.DecisionTreeScratch * 100).toFixed(2)}%</td>
                        <td className="border p-2">{row.metric === 'Time (s)' ? row.XGBoost.toFixed(4) : (row.XGBoost * 100).toFixed(2)}%</td>
                        <td className="border p-2">{row.metric === 'Time (s)' ? row.XGBoostScratch.toFixed(4) : (row.XGBoostScratch * 100).toFixed(2)}%</td>
                      <td className="border p-2">{row.metric === 'Time (s)' ? row.LightGBM.toFixed(4) : (row.LightGBM * 100).toFixed(2)}%</td>
                    </tr>
                    ))}
                  </tbody>
                </table>
              </CardContent>
            </Card>
          </motion.div>
        </TabsContent>

        <TabsContent value="patient">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }} 
            animate={{ opacity: 1, scale: 1 }} 
            transition={{ delay: 0.3, duration: 0.4 }}
            className="grid grid-cols-1 md:grid-cols-2 gap-6"
          >
            <Card className="rounded-2xl shadow-lg">
              <CardContent className="p-4">
                <h2 className="text-xl font-semibold text-center mb-2">📈 Bar Chart Overview (Performance - Patient)</h2>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={performanceData}>
                    <XAxis dataKey="metric" />
                    <YAxis domain={[0, 1]} />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="SVM" fill="#3b82f6" radius={[8, 8, 0, 0]} />
                    <Bar dataKey="SVMScratch" fill="#60a5fa" radius={[8, 8, 0, 0]} />
                    <Bar dataKey="DecisionTree" fill="#10b981" radius={[8, 8, 0, 0]} />
                    <Bar dataKey="DecisionTreeScratch" fill="#34d399" radius={[8, 8, 0, 0]} />
                    <Bar dataKey="XGBoost" fill="#f97316" radius={[8, 8, 0, 0]} />
                    <Bar dataKey="XGBoostScratch" fill="#fb923c" radius={[8, 8, 0, 0]} />
                    <Bar dataKey="LightGBM" fill="#8b5cf6" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card className="rounded-2xl shadow-lg">
              <CardContent className="p-4">
                <h2 className="text-xl font-semibold text-center mb-2">📈 Bar Chart Overview (Time - Patient)</h2>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={timeData}>
                    <XAxis dataKey="metric" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="SVM" fill="#3b82f6" radius={[8, 8, 0, 0]} />
                    <Bar dataKey="SVMScratch" fill="#60a5fa" radius={[8, 8, 0, 0]} />
                    <Bar dataKey="DecisionTree" fill="#10b981" radius={[8, 8, 0, 0]} />
                    <Bar dataKey="DecisionTreeScratch" fill="#34d399" radius={[8, 8, 0, 0]} />
                    <Bar dataKey="XGBoost" fill="#f97316" radius={[8, 8, 0, 0]} />
                    <Bar dataKey="XGBoostScratch" fill="#fb923c" radius={[8, 8, 0, 0]} />
                    <Bar dataKey="LightGBM" fill="#8b5cf6" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card className="rounded-2xl shadow-lg col-span-2">
              <CardContent className="p-4">
                <h2 className="text-xl font-semibold text-center mb-2">📋 Performance Table (Patient)</h2>
                <table className="w-full text-center border-collapse">
                  <thead>
                    <tr className="bg-gray-100">
                      <th className="border p-2">Metric</th>
                      <th className="border p-2">SVM</th>
                      <th className="border p-2">SVM Scratch</th>
                      <th className="border p-2">Decision Tree</th>
                      <th className="border p-2">Decision Tree Scratch</th>
                      <th className="border p-2">XGBoost</th>
                      <th className="border p-2">XGBoost Scratch</th>
                      <th className="border p-2">LightGBM</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[...performanceData, ...timeData].map((row, i) => (
                      <tr key={i} className="hover:bg-gray-50">
                        <td className="border p-2 font-medium">{row.metric}</td>
                        <td className="border p-2">{row.metric === 'Time (s)' ? row.SVM.toFixed(4) : (row.SVM * 100).toFixed(2)}%</td>
                        <td className="border p-2">{row.metric === 'Time (s)' ? row.SVMScratch.toFixed(4) : (row.SVMScratch * 100).toFixed(2)}%</td>
                        <td className="border p-2">{row.metric === 'Time (s)' ? row.DecisionTree.toFixed(4) : (row.DecisionTree * 100).toFixed(2)}%</td>
                        <td className="border p-2">{row.metric === 'Time (s)' ? row.DecisionTreeScratch.toFixed(4) : (row.DecisionTreeScratch * 100).toFixed(2)}%</td>
                        <td className="border p-2">{row.metric === 'Time (s)' ? row.XGBoost.toFixed(4) : (row.XGBoost * 100).toFixed(2)}%</td>
                        <td className="border p-2">{row.metric === 'Time (s)' ? row.XGBoostScratch.toFixed(4) : (row.XGBoostScratch * 100).toFixed(2)}%</td>
                        <td className="border p-2">{row.metric === 'Time (s)' ? row.LightGBM.toFixed(4) : (row.LightGBM * 100).toFixed(2)}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </CardContent>
            </Card>
          </motion.div>
        </TabsContent>
      </Tabs>

      <div className="mt-10 text-sm text-gray-600 text-center">
        📌 These results are based on the PIMA Indian Diabetes dataset and evaluated on an 80-20 train-test split.
      </div>
    </div>
  );
}