import React, { useState, useEffect } from "react";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

import {
  Search,
  TrendingUp,
  AlertTriangle,
  MessageSquare,
  ThumbsUp,
  ThumbsDown,
  Minus,
  Bell,
  Globe,
  RefreshCw,
} from "lucide-react";

/**
 * Full single-file App.jsx
 * - Paste into src/App.jsx (ensure your entry imports './App.jsx')
 * - Uses only client-side simulated data (no external API)
 */

const BrandTracker = () => {
  const [brandName, setBrandName] = useState("");
  const [isTracking, setIsTracking] = useState(false);
  const [mentions, setMentions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [alerts, setAlerts] = useState([]);
  const [selectedSentiment, setSelectedSentiment] = useState("all");

  const generateMention = (brand) => {
    const platforms = ["Twitter", "Reddit", "News", "Blog", "Facebook", "LinkedIn", "Forum"];
    const sentiments = ["positive", "negative", "neutral"];
    const topics = ["Product Quality", "Customer Service", "Pricing", "Innovation", "Brand Values", "Competition"];

    const sentiment = sentiments[Math.floor(Math.random() * sentiments.length)];
    const platform = platforms[Math.floor(Math.random() * platforms.length)];
    const topic = topics[Math.floor(Math.random() * topics.length)];

    const templates = {
      positive: [
        `Just tried ${brand} and I'm blown away by the quality!`,
        `${brand} has the best customer service I've ever experienced`,
        `Highly recommend ${brand} to anyone looking for quality`,
        `${brand} really knows how to innovate in this space`,
      ],
      negative: [
        `Not impressed with ${brand}'s latest offering`,
        `${brand} customer support was disappointing`,
        `Expected better from ${brand} given the price point`,
        `${brand} needs to step up their game`,
      ],
      neutral: [
        `Checking out ${brand}'s new features`,
        `Anyone have experience with ${brand}?`,
        `${brand} announced new updates today`,
        `Comparing ${brand} with competitors`,
      ],
    };

    return {
      id: Date.now() + Math.random(),
      platform,
      sentiment,
      topic,
      content: templates[sentiment][Math.floor(Math.random() * templates[sentiment].length)],
      author: `@user${Math.floor(Math.random() * 10000)}`,
      timestamp: new Date(),
      engagement: Math.floor(Math.random() * 500),
      reach: Math.floor(Math.random() * 10000),
    };
  };

  const startTracking = () => {
    if (!brandName.trim()) return;

    setLoading(true);
    setIsTracking(true);

    const initial = Array.from({ length: 20 }, () => generateMention(brandName));
    setMentions(initial);
    setLoading(false);

    const negCount = initial.filter((m) => m.sentiment === "negative").length;
    if (negCount > 5) {
      setAlerts((p) => [
        ...p,
        {
          id: Date.now(),
          severity: "high",
          message: `Negative sentiment spike detected! ${negCount} negative mentions`,
          timestamp: new Date(),
        },
      ]);
    }
  };

  useEffect(() => {
    if (!isTracking) return;

    const interval = setInterval(() => {
      const mention = generateMention(brandName);
      setMentions((p) => [mention, ...p].slice(0, 100));

      if (mention.engagement > 400) {
        setAlerts((p) => [
          ...p,
          {
            id: Date.now(),
            severity: "info",
            message: `High engagement: ${mention.engagement} on ${mention.platform}`,
            timestamp: new Date(),
          },
        ]);
      }
    }, 2500);

    return () => clearInterval(interval);
  }, [isTracking, brandName]);

  // Metrics and chart data
  const sentimentCounts = {
    positive: mentions.filter((m) => m.sentiment === "positive").length,
    negative: mentions.filter((m) => m.sentiment === "negative").length,
    neutral: mentions.filter((m) => m.sentiment === "neutral").length,
  };

  const sentimentScore = mentions.length > 0
    ? Math.round(((sentimentCounts.positive - sentimentCounts.negative) / mentions.length) * 100)
    : 0;

  const platformCounts = mentions.reduce((acc, m) => {
    acc[m.platform] = (acc[m.platform] || 0) + 1;
    return acc;
  }, {});

  const platformChartData = Object.entries(platformCounts).map(([name, value]) => ({ name, mentions: value }));

  // timeline: bucket by hour
  const timelineData = mentions.reduce((acc, m) => {
    const hour = new Date(m.timestamp).getHours();
    const key = `${hour}:00`;
    if (!acc[key]) acc[key] = { time: key, positive: 0, negative: 0, neutral: 0 };
    acc[key][m.sentiment] = (acc[key][m.sentiment] || 0) + 1;
    return acc;
  }, {});

  const timelineChartData = Object.values(timelineData).slice(-12);

  const COLORS = { positive: "#10b981", negative: "#ef4444", neutral: "#6b7280" };

  const filteredMentions = selectedSentiment === "all"
    ? mentions
    : mentions.filter((m) => m.sentiment === selectedSentiment);

  const totalReach = mentions.reduce((s, m) => s + (m.reach || 0), 0);
  const avgEngagement = mentions.length > 0 ? Math.round(mentions.reduce((s, m) => s + m.engagement, 0) / mentions.length) : 0;

  // topic counts (fixed reduce - no comma operator)
  const topicCounts = mentions.reduce((acc, m) => {
    acc[m.topic] = (acc[m.topic] || 0) + 1;
    return acc;
  }, {});

  const sortedTopics = Object.entries(topicCounts).sort((a, b) => b[1] - a[1]); // [ [topic, count], ... ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 text-white p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2 bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-pink-400">
            Brand Reputation Tracker
          </h1>
          <p className="text-slate-400">Real-time brand monitoring across platforms</p>
        </div>

        {/* Search Bar */}
        <div className="bg-slate-800/50 p-6 rounded-xl mb-6 border border-slate-700">
          <div className="flex gap-4">
            <div className="flex-1 relative">
              {/* Icon is a JSX element (correct) */}
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
              <input
                type="text"
                value={brandName}
                placeholder="Enter brand name…"
                disabled={isTracking}
                onChange={(e) => setBrandName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && startTracking()}
                className="w-full pl-12 pr-4 py-3 bg-slate-900/50 border border-slate-600 rounded-lg"
              />
            </div>

            <button
              onClick={startTracking}
              disabled={loading || isTracking || !brandName.trim()}
              className="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 rounded-lg font-semibold disabled:opacity-50 flex items-center gap-2"
            >
              {loading ? <RefreshCw className="animate-spin" size={18} /> : <Search size={18} />}
              <span>{isTracking ? "Tracking…" : "Start"}</span>
            </button>
          </div>
        </div>

        {/* Empty state */}
        {!isTracking && (
          <div className="text-center py-20">
            <MessageSquare size={64} className="mx-auto mb-4 text-slate-700" />
            <h3 className="text-2xl font-bold mb-2 text-slate-400">Start Tracking Your Brand</h3>
            <p className="text-slate-500">Enter a brand name above to begin monitoring mentions</p>
          </div>
        )}

        {/* Main UI */}
        {isTracking && (
          <>
            {/* Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
              <MetricCard title="Total Mentions" value={mentions.length} icon={<MessageSquare className="text-purple-400" />} />
              <MetricCard title="Sentiment Score" value={sentimentScore} icon={<TrendingUp className="text-green-400" />} />
              <MetricCard title="Total Reach" value={`${(totalReach / 1000).toFixed(1)}K`} icon={<Globe className="text-blue-400" />} />
              <MetricCard title="Active Alerts" value={alerts.length} icon={<Bell className="text-orange-400" />} />
            </div>

            {/* Alerts */}
            {alerts.length > 0 && (
              <div className="bg-slate-800/50 p-6 rounded-xl mb-6 border border-slate-700">
                <div className="flex items-center gap-2 mb-4">
                  <AlertTriangle className="text-orange-400" />
                  <h2 className="text-xl font-bold">Active Alerts</h2>
                </div>
                <div className="space-y-3 max-h-40 overflow-y-auto">
                  {alerts.slice(-5).reverse().map((a) => (
                    <AlertItem key={a.id} alert={a} />
                  ))}
                </div>
              </div>
            )}

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
              {/* Sentiment Timeline */}
              <ChartCard title="Sentiment Timeline">
                <div style={{ width: "100%", height: 260 }}>
                  <ResponsiveContainer>
                    <LineChart data={timelineChartData.length ? timelineChartData : []}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                      <XAxis dataKey="time" stroke="#9ca3af" />
                      <YAxis stroke="#9ca3af" />
                      <Tooltip contentStyle={{ backgroundColor: "#0f172a", borderRadius: 8 }} />
                      <Legend />
                      <Line dataKey="positive" stroke={COLORS.positive} strokeWidth={2} />
                      <Line dataKey="negative" stroke={COLORS.negative} strokeWidth={2} />
                      <Line dataKey="neutral" stroke={COLORS.neutral} strokeWidth={2} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </ChartCard>

              {/* Platform Distribution */}
              <ChartCard title="Platform Distribution">
                <div style={{ width: "100%", height: 260 }}>
                  <ResponsiveContainer>
                    <BarChart data={platformChartData.length ? platformChartData : []}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                      <XAxis dataKey="name" stroke="#9ca3af" />
                      <YAxis stroke="#9ca3af" />
                      <Tooltip />
                      <Bar dataKey="mentions" fill="#8b5cf6" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </ChartCard>

              {/* Sentiment Breakdown */}
              <ChartCard title="Sentiment Breakdown">
                <div className="flex items-center justify-center">
                  <div style={{ width: "60%", height: 260 }}>
                    <ResponsiveContainer>
                      <PieChart>
                        <Pie
                          data={[
                            { name: "Positive", value: sentimentCounts.positive },
                            { name: "Negative", value: sentimentCounts.negative },
                            { name: "Neutral", value: sentimentCounts.neutral },
                          ]}
                          cx="50%"
                          cy="50%"
                          outerRadius={90}
                          dataKey="value"
                        >
                          <Cell fill={COLORS.positive} />
                          <Cell fill={COLORS.negative} />
                          <Cell fill={COLORS.neutral} />
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </ChartCard>

              {/* Topics */}
              <ChartCard title="Top Topics">
                <div className="space-y-3">
                  {sortedTopics.length === 0 && <p className="text-slate-400">No topics yet</p>}
                  {sortedTopics.map(([topic, count]) => (
                    <TopicBar key={topic} topic={topic} count={count} total={mentions.length || 1} />
                  ))}
                </div>
              </ChartCard>
            </div>

            {/* Recent Mentions */}
            <div className="bg-slate-800/50 rounded-xl p-6 border border-slate-700">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold">Recent Mentions</h2>
                <div className="flex gap-2">
                  {["all", "positive", "negative", "neutral"].map((s) => (
                    <button
                      key={s}
                      onClick={() => setSelectedSentiment(s)}
                      className={`px-3 py-1 rounded-lg text-sm font-medium ${selectedSentiment === s ? "bg-purple-600 text-white" : "bg-slate-700 text-slate-400"
                        }`}
                    >
                      {s.charAt(0).toUpperCase() + s.slice(1)}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-3 max-h-96 overflow-y-auto">
                {filteredMentions.length === 0 && <p className="text-slate-400">No mentions yet</p>}
                {filteredMentions.map((m) => (
                  <MentionItem key={m.id} m={m} />
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

/* Small presentational components (kept inside single file) */

const MetricCard = ({ title, value, icon }) => (
  <div className="bg-slate-800/50 p-6 rounded-xl border border-slate-700">
    <div className="flex items-center justify-between mb-2">
      <span className="text-slate-400">{title}</span>
      <div>{icon}</div>
    </div>
    <div className="text-3xl font-bold">{value}</div>
  </div>
);

const ChartCard = ({ title, children }) => (
  <div className="bg-slate-800/50 p-6 rounded-xl border border-slate-700">
    <h3 className="text-xl font-bold mb-4">{title}</h3>
    {children}
  </div>
);

const TopicBar = ({ topic, count, total }) => {
  const pct = total > 0 ? Math.round((count / total) * 100) : 0;
  return (
    <div>
      <div className="flex justify-between mb-1">
        <span className="text-white">{topic}</span>
        <span className="text-slate-400">{count}</span>
      </div>
      <div className="w-full bg-slate-700 rounded-full h-2">
        <div className="bg-gradient-to-r from-purple-500 to-pink-500 h-2 rounded-full" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
};

const AlertItem = ({ alert }) => (
  <div className="p-3 bg-slate-900/50 rounded-lg border border-slate-600">
    <p className="text-sm text-white">{alert.message}</p>
    <p className="text-xs text-slate-500 mt-1">{new Date(alert.timestamp).toLocaleTimeString()}</p>
  </div>
);

const MentionItem = ({ m }) => (
  <div className="p-4 bg-slate-900/50 rounded-lg border border-slate-600">
    <div className="flex items-start justify-between mb-2">
      <div className="flex items-center gap-2">
        <span className={`px-2 py-1 rounded text-xs font-medium ${m.sentiment === "positive"
            ? "bg-green-900/30 text-green-400"
            : m.sentiment === "negative"
              ? "bg-red-900/30 text-red-400"
              : "bg-gray-900/30 text-gray-400"
          }`}>
          {m.sentiment}
        </span>

        <span className="px-2 py-1 rounded text-xs bg-purple-900/30 text-purple-400">{m.platform}</span>
        <span className="px-2 py-1 rounded text-xs bg-blue-900/30 text-blue-400">{m.topic}</span>
      </div>

      <span className="text-xs text-slate-500">{new Date(m.timestamp).toLocaleTimeString()}</span>
    </div>

    <p className="text-sm text-slate-300 mb-2">{m.content}</p>

    <div className="flex items-center justify-between text-xs text-slate-500">
      <span>{m.author}</span>
      <span>👁 {m.reach.toLocaleString()} | 💬 {m.engagement}</span>
    </div>
  </div>
);

export default BrandTracker;
