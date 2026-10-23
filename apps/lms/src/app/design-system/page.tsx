import React from "react";
import { 
  Button, Card, CardHeader, CardContent, Input, Badge, 
  StatCard, Select, Table, TableHeader, TableBody, 
  TableRow, TableHead, TableCell, CourseCard, ProgressBar
} from "@/components/ui";
import { Users, LayoutDashboard } from "lucide-react";

export default function DesignSystemPreview() {
  return (
    <div className="min-h-screen bg-background text-text-primary p-8">
      <div className="max-w-5xl mx-auto space-y-12">
        <div>
          <h1 className="text-3xl font-extrabold mb-2 text-primary">GEONIXA LMS - Design System</h1>
          <p className="text-text-secondary">Phase 1: Reusable Components & Tokens</p>
        </div>

        {/* Buttons */}
        <section className="space-y-4">
          <h2 className="text-xl font-bold border-b pb-2">Buttons</h2>
          <div className="flex flex-wrap gap-4 items-center">
            <Button variant="primary">Primary Button</Button>
            <Button variant="secondary">Secondary Button</Button>
            <Button variant="outline">Outline Button</Button>
            <Button variant="ghost">Ghost Button</Button>
            <Button variant="primary" disabled>Disabled</Button>
          </div>
        </section>

        {/* Badges */}
        <section className="space-y-4">
          <h2 className="text-xl font-bold border-b pb-2">Badges</h2>
          <div className="flex flex-wrap gap-4">
            <Badge variant="default">Default</Badge>
            <Badge variant="success">Success</Badge>
            <Badge variant="warning">Warning</Badge>
            <Badge variant="error">Error</Badge>
            <Badge variant="neutral">Neutral</Badge>
          </div>
        </section>

        {/* Inputs & Selects */}
        <section className="space-y-4">
          <h2 className="text-xl font-bold border-b pb-2">Forms</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Input label="Email Address" placeholder="alex@example.com" />
            <Input label="Password" type="password" error="Password must be at least 8 characters" />
            <Select label="Role">
              <option>Student</option>
              <option>Mentor</option>
              <option>Admin</option>
            </Select>
          </div>
        </section>

        {/* Cards & Stats */}
        <section className="space-y-4">
          <h2 className="text-xl font-bold border-b pb-2">Cards & Stats</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <StatCard label="Total Students" value="1,248" icon={Users} />
            <StatCard label="Active Courses" value="24" icon={LayoutDashboard} iconBg="bg-blue-100" iconColor="text-blue-600" />
            <Card>
              <CardHeader><h3 className="font-bold">Standard Card</h3></CardHeader>
              <CardContent><p className="text-sm text-text-secondary">This is a standard card component for wrapping content.</p></CardContent>
            </Card>
          </div>
        </section>

        {/* Course Card & Progress */}
        <section className="space-y-4">
          <h2 className="text-xl font-bold border-b pb-2">Course Components</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <CourseCard 
              title="Machine Learning Foundation"
              imageSrc="/images/glowing_digital_helix_1791365542209.jpg"
              progress={75}
              nextLesson="Neural Networks Basics"
              instructor="Dr. Sarah Jenkins"
            />
            <div className="space-y-4 bg-surface p-6 rounded-2xl border border-border">
              <h3 className="font-bold">Progress Bars</h3>
              <ProgressBar value={25} />
              <ProgressBar value={60} color="bg-green-500" />
              <ProgressBar value={100} color="bg-blue-500" />
            </div>
          </div>
        </section>

        {/* Table */}
        <section className="space-y-4">
          <h2 className="text-xl font-bold border-b pb-2">Tables</h2>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>User</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow>
                <TableCell className="font-bold">Alex Carter</TableCell>
                <TableCell>Student</TableCell>
                <TableCell><Badge variant="success">Active</Badge></TableCell>
              </TableRow>
              <TableRow>
                <TableCell className="font-bold">Sarah Jenkins</TableCell>
                <TableCell>Mentor</TableCell>
                <TableCell><Badge variant="warning">Pending</Badge></TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </section>
      </div>
    </div>
  );
}
