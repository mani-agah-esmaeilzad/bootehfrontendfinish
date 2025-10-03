// src/components/pdf/ReportPDFLayout.tsx
import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SpiderChart } from "@/components/ui/SpiderChart";
import ReactMarkdown from "react-markdown";
import {
  Bar,
  BarChart,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Pie,
  PieChart,
  Cell,
  Line,
  LineChart,
  Legend,
  Treemap,
} from "recharts";
import { Logo } from "@/components/ui/logo";

interface ReportDetail {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  questionnaire_title: string;
  completed_at: string | null;
  max_score?: number;
  analysis: any;
}

interface PDFLayoutProps {
  report: ReportDetail;
}

const COLORS = [
  "#0088FE",
  "#00C49F",
  "#FFBB28",
  "#FF8042",
  "#A020F0",
  "#FF69B4",
];
const toNum = (val: any): number => Number(val) || 0;

export const ReportPDFLayout = React.forwardRef<HTMLDivElement, PDFLayoutProps>(
  ({ report }, ref) => {
    const { analysis } = report;

    const chartData =
      analysis.factor_scores?.map((item: any) => ({
        subject: item.factor,
        score: toNum(item.score),
        fullMark: toNum(item.maxScore),
      })) || [];

    const sentimentData = analysis.sentiment_analysis
      ? Object.entries(analysis.sentiment_analysis).map(([name, value]) => ({
          name,
          value: toNum(value),
        }))
      : [];

    const keywordData =
      analysis.keyword_analysis?.map((item: any) => ({
        ...item,
        mentions: toNum(item.mentions),
      })) || [];

    const verbosityData =
      analysis.verbosity_trend?.map((item: any) => ({
        ...item,
        word_count: toNum(item.word_count),
      })) || [];

    const actionData = analysis.action_orientation
      ? [
          {
            name: "مقایسه",
            action_words: toNum(analysis.action_orientation.action_words),
            passive_words: toNum(analysis.action_orientation.passive_words),
          },
        ]
      : [];

    const problemSolvingData = analysis.problem_solving_approach
      ? Object.entries(analysis.problem_solving_approach).map(
          ([name, value]) => ({ name, value: toNum(value) })
        )
      : [];

    return (
      <div
        ref={ref}
        style={{
          width: "850px",
          padding: "40px",
          backgroundColor: "white",
          color: "black",
          fontFamily: "Vazir, Tahoma, sans-serif",
          direction: "rtl",
          textAlign: "right",
        }}
      >
        {/* صفحه کاور */}
        <div className="flex flex-col items-center justify-center h-[90vh] border-4 border-gray-800 rounded-lg">
          <Logo variant="large" />
          <h1 className="text-4xl font-extrabold mt-10 text-gray-900">
            گزارش نهایی ارزیابی شایستگی
          </h1>
          <h2 className="text-2xl mt-6 text-blue-700">
            {report.firstName} {report.lastName} ({report.username})
          </h2>
          <p className="mt-4 text-gray-600">{report.questionnaire_title}</p>
          <p className="mt-2 text-gray-500">
            تاریخ تکمیل:{" "}
            {report.completed_at
              ? new Date(report.completed_at).toLocaleDateString("fa-IR")
              : ""}
          </p>
        </div>

        {/* خلاصه مدیریتی */}
        <div style={{ pageBreakBefore: "always" }}>
          <h2 className="text-2xl font-bold border-b-2 pb-2 mb-4">
            خلاصه مدیریتی
          </h2>
          <p className="text-sm leading-relaxed text-gray-700">
            این گزارش به منظور تحلیل شایستگی‌های کلیدی {report.firstName}{" "}
            {report.lastName} تدوین شده است. داده‌ها شامل نمودارها و تحلیل‌های
            کیفی هستند که تصویری روشن از نقاط قوت و زمینه‌های بهبود فرد ارائه
            می‌دهند.
          </p>
        </div>

        {/* امتیاز کل + نمودار شایستگی‌ها */}
        <div style={{ pageBreakBefore: "always" }}>
          <div className="grid grid-cols-5 gap-6">
            <div className="col-span-2">
              <h2 className="text-xl font-bold border-b pb-2">امتیاز کل</h2>
              <div className="text-center p-4 rounded-lg bg-blue-50">
                <p className="font-bold text-6xl text-blue-800">
                  {toNum(analysis.score)}
                  <span className="text-2xl text-gray-500">
                    {" "}
                    / {report.max_score || 100}
                  </span>
                </p>
              </div>
              <h2 className="text-xl font-bold border-b pb-2 mt-6">
                نمودار شایستگی‌ها
              </h2>
              <div className="w-full h-[300px]">
                <SpiderChart data={chartData} />
              </div>
            </div>
            <div className="col-span-3">
              <h2 className="text-xl font-bold border-b pb-2">تحلیل کیفی</h2>
              <div className="prose prose-sm max-w-none mt-4">
                <ReactMarkdown>{analysis.report || ""}</ReactMarkdown>
              </div>
            </div>
          </div>
        </div>

        {/* تحلیل‌های تکمیلی */}
        <div style={{ pageBreakBefore: "always" }}>
          <h2 className="text-2xl font-bold border-b-2 pb-4 mb-6">
            تحلیل‌های تکمیلی
          </h2>
          <div className="grid grid-cols-2 gap-8">
            {/* احساسات */}
            <Card>
              <CardHeader>
                <CardTitle>تحلیل احساسات</CardTitle>
              </CardHeader>
              <CardContent className="h-72">
                <ResponsiveContainer>
                  <PieChart>
                    {sentimentData.length > 0 && (
                      <Pie
                        data={sentimentData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        outerRadius={80}
                        label
                      >
                        {sentimentData.map((entry, index) => (
                          <Cell
                            key={`cell-${index}`}
                            fill={COLORS[index % COLORS.length]}
                          />
                        ))}
                      </Pie>
                    )}
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* کلمات کلیدی */}
            <Card>
              <CardHeader>
                <CardTitle>کلمات کلیدی پرتکرار</CardTitle>
              </CardHeader>
              <CardContent className="h-72">
                <ResponsiveContainer>
                  <BarChart data={keywordData} layout="vertical">
                    <XAxis type="number" />
                    <YAxis dataKey="keyword" type="category" width={100} />
                    <Tooltip />
                    <Bar dataKey="mentions" fill="#82ca9d" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* روند پرحرفی */}
            <Card>
              <CardHeader>
                <CardTitle>روند تعداد کلمات</CardTitle>
              </CardHeader>
              <CardContent className="h-72">
                <ResponsiveContainer>
                  <LineChart data={verbosityData}>
                    <XAxis dataKey="turn" />
                    <YAxis />
                    <Tooltip />
                    <Line dataKey="word_count" stroke="#ffc658" />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* کنش‌محوری */}
            <Card>
              <CardHeader>
                <CardTitle>کنش‌محوری</CardTitle>
              </CardHeader>
              <CardContent className="h-72">
                <ResponsiveContainer>
                  <BarChart data={actionData}>
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="action_words" fill="#8884d8" />
                    <Bar dataKey="passive_words" fill="#82ca9d" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* رویکرد حل مسئله */}
            <Card>
              <CardHeader>
                <CardTitle>رویکرد حل مسئله</CardTitle>
              </CardHeader>
              <CardContent className="h-72">
                <ResponsiveContainer>
                  <PieChart>
                    {problemSolvingData.length > 0 && (
                      <Pie
                        data={problemSolvingData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={90}
                        label
                      >
                        {problemSolvingData.map((entry, index) => (
                          <Cell
                            key={`cell-${index}`}
                            fill={COLORS[index % COLORS.length]}
                          />
                        ))}
                      </Pie>
                    )}
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* سطح اطمینان */}
            <Card className="flex flex-col items-center justify-center text-center">
              <CardHeader>
                <CardTitle>سطح اطمینان</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-7xl font-bold text-blue-700">
                  {toNum(analysis.confidence_level?.score)}
                </p>
                <p className="mt-2 text-gray-600">از ۱۰</p>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* جمع‌بندی */}
        <div style={{ pageBreakBefore: "always" }}>
          <h2 className="text-2xl font-bold border-b-2 pb-2 mb-4">جمع‌بندی</h2>
          <p className="text-sm leading-relaxed text-gray-700">
            بر اساس تحلیل داده‌ها، {report.firstName} {report.lastName} در برخی
            حوزه‌ها مثل <strong>نوآوری</strong> و{" "}
            <strong>ارتباطات مؤثر</strong> عملکرد مطلوبی دارد و می‌تواند با
            تمرکز بر <strong>تصمیم‌گیری قاطع</strong> و{" "}
            <strong>حل مسئله پیچیده</strong> مسیر رشد بهتری را طی کند.
          </p>
        </div>
      </div>
    );
  }
);
