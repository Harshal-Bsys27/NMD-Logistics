'use client';

import { useState } from 'react';
import { ChevronDown, Search, Package, Truck, Users, BarChart3, Settings, BookOpen } from 'lucide-react';
import Link from 'next/link';

const helpSections = [
  {
    icon: Package,
    title: 'Orders',
    description: 'Manage delivery orders and track their status',
    topics: [
      { title: 'Creating New Orders', content: 'Navigate to Orders > New Order. Fill in pickup/delivery locations, package details, and priority level. Click Save to create the order.' },
      { title: 'Tracking Orders', content: 'View real-time order status in the Orders dashboard. Filter by status or search by order number. Click on any order to see detailed information.' },
      { title: 'Editing Orders', content: 'Only draft orders can be edited. Click on the order and use the Edit Form to make changes. Confirmed orders require support assistance.' },
      { title: 'Order Statuses', content: 'Draft → Confirmed → Assigned → Picked Up → In Transit → Delivered. Failed and Cancelled are terminal states.' },
    ],
  },
  {
    icon: Truck,
    title: 'Drivers & Fleet',
    description: 'Manage drivers and track their performance',
    topics: [
      { title: 'Adding Drivers', content: 'Admin only. Navigate to Drivers section. Add driver details including vehicle info, license, and contact information.' },
      { title: 'Driver Performance', content: 'Track ratings, completed deliveries, and efficiency scores. View historical assignments and customer feedback.' },
      { title: 'Availability Status', content: 'Drivers can update status: Available, On Delivery, On Break, Off Duty. Real-time status updates for optimal assignment.' },
      { title: 'Vehicle Management', content: 'Each driver is assigned a vehicle. Track vehicle type, number, insurance, and maintenance schedules.' },
    ],
  },
  {
    icon: Users,
    title: 'Assignments',
    description: 'Real-time job assignments and tracking',
    topics: [
      { title: 'Creating Assignments', content: 'System auto-suggests drivers based on location, availability, and rating. Manually assign or accept suggestions.' },
      { title: 'Assignment Flow', content: 'Pending → Accepted → In Progress → Completed. Drivers can accept/reject via app notifications.' },
      { title: 'Route Optimization', content: 'System considers location, traffic, and driver capacity to optimize routes and reduce delivery time.' },
      { title: 'Real-time Tracking', content: 'Track live location of drivers. View ETA and route details. Customers get real-time updates.' },
    ],
  },
  {
    icon: BarChart3,
    title: 'Analytics',
    description: 'View performance metrics and insights',
    topics: [
      { title: 'Order Analytics', content: 'Track order trends, success rates, and average delivery times. View revenue and profit metrics.' },
      { title: 'Driver Performance', content: 'Compare driver ratings, efficiency scores, and completion rates. Identify top performers.' },
      { title: 'Fleet Insights', content: 'Monitor fleet utilization, cost per delivery, and vehicle maintenance needs.' },
      { title: 'Custom Reports', content: 'Generate reports by date range, driver, customer, or route. Export data in CSV format.' },
    ],
  },
  {
    icon: Settings,
    title: 'Settings',
    description: 'Configure workspace and preferences',
    topics: [
      { title: 'Profile Settings', content: 'Upload or change your profile photo from Profile & settings. Photos must be JPG, PNG, or WebP and no larger than 5 MB. Contact an administrator to change your name or contact details.' },
      { title: 'Notifications', content: 'View live order and assignment updates in the notification bell. Enable desktop alerts from the bell menu; notification history is saved in this browser.' },
      { title: 'Security', content: 'Reset a forgotten password from the sign-in page using “Forgot password?”. Two-factor authentication and API key management are not available in this release.' },
      { title: 'Integrations', content: 'Connect with payment providers and courier APIs. Configure webhooks for real-time updates.' },
    ],
  },
];

function FAQItem({ question, answer }: { question: string; answer: string }) {
  const [open, setOpen] = useState(false);
  return (
    <button
      onClick={() => setOpen(!open)}
      aria-expanded={open}
      className="w-full rounded-md text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <div className="surface-glass rounded-lg border border-border p-4 transition hover:border-ring/50">
        <div className="flex items-center justify-between">
          <h4 className="font-semibold text-foreground">{question}</h4>
          <ChevronDown
            className={`h-5 w-5 text-muted-foreground transition ${open ? 'rotate-180' : ''}`}
          />
        </div>
        {open && <p className="mt-3 text-foreground">{answer}</p>}
      </div>
    </button>
  );
}

export default function HelpPage() {
  const [selectedSection, setSelectedSection] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');

  const currentSection = helpSections[selectedSection];
  const CurrentIcon = currentSection.icon;

  const faqs = [
    { q: 'How do I reset my password?', a: 'On the sign-in page, select “Forgot password?”, enter your account email, and follow the reset link sent to your inbox.' },
    { q: 'Can I bulk import orders?', a: 'Bulk CSV order import is not available in this release. Create orders individually from the Orders page.' },
    { q: 'How are drivers assigned to orders?', a: 'The system automatically selects the best driver based on location, availability, rating, and current load.' },
    { q: 'What formats do reports support?', a: 'Available reports can be exported as CSV. PDF and Excel exports are not available in this release.' },
    { q: 'Is live tracking real-time?', a: 'Customer tracking pages show recorded delivery milestones. Live GPS positions and live dashboard map tracking are not available in this release.' },
    { q: 'How do I contact support?', a: 'Contact your workspace administrator or the support channel provided by your organization.' },
  ];

  const filteredSections = helpSections.filter(
    (section) =>
      section.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      section.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="bg-background px-3 py-5 text-foreground sm:px-6 sm:py-6 lg:px-8 lg:py-8">
      <div className="w-full space-y-6">
        {/* Header */}
        <div>
          <div className="flex items-center gap-3">
            <div className="rounded-md bg-primary/10 p-3 text-primary">
              <BookOpen className="h-8 w-8" />
            </div>
            <div>
              <h1 className="text-3xl font-semibold text-foreground">Help & Support</h1>
              <p className="mt-1 text-muted-foreground">Find answers and learn how to use NMD Logistics</p>
            </div>
          </div>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-4 top-3.5 h-5 w-5 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search help topics..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="min-h-11 w-full rounded-lg border border-input bg-background px-12 py-2.5 text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </div>

        {/* Main Content */}
        <div className="grid gap-8 lg:grid-cols-3">
          {/* Sidebar */}
          <div className="space-y-3 lg:col-span-1">
            {filteredSections.map((section, index) => {
              const Icon = section.icon;
              const actualIndex = helpSections.indexOf(section);
              return (
                <button
                  key={index}
                  onClick={() => setSelectedSection(actualIndex)}
                  className={`surface-glass min-h-16 w-full rounded-lg border p-4 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                    selectedSection === actualIndex
                      ? 'border-primary/50 bg-primary/10'
                      : 'border-border hover:border-ring/50'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <Icon className="mt-1 h-5 w-5 flex-shrink-0 text-primary" />
                    <div>
                      <h3 className="font-semibold text-foreground">{section.title}</h3>
                      <p className="text-xs text-muted-foreground">{section.description}</p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Content */}
          <div className="space-y-6 lg:col-span-2">
            <div className="surface-glass rounded-lg p-6 sm:p-8">
              <div className="mb-6 flex items-center gap-3">
                <div className="rounded-md bg-primary/10 p-3 text-primary">
                  <CurrentIcon className="h-6 w-6" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-foreground">{currentSection.title}</h2>
                  <p className="text-muted-foreground">{currentSection.description}</p>
                </div>
              </div>

              <div className="space-y-4 border-t border-border pt-6">
                {currentSection.topics.map((topic, i) => (
                  <div key={i}>
                    <h4 className="font-semibold text-foreground">{topic.title}</h4>
                    <p className="mt-2 text-muted-foreground">{topic.content}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* FAQs */}
        <div className="space-y-6">
          <div>
            <h2 className="text-xl font-semibold text-foreground">Frequently Asked Questions</h2>
            <p className="mt-2 text-muted-foreground">Quick answers to common questions</p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {faqs.map((faq, i) => (
              <FAQItem key={i} question={faq.q} answer={faq.a} />
            ))}
          </div>
        </div>

        {/* Contact */}
        <div className="surface-glass rounded-lg border border-primary/20 bg-primary/5 p-6 sm:p-8">
          <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-xl font-semibold text-foreground">Need more help?</h3>
              <p className="mt-1 text-muted-foreground">Our support team is available 24/7</p>
            </div>
            <div className="flex gap-3">
              <a
                href="mailto:support@nmdlogistics.com"
                className="inline-flex min-h-11 items-center rounded-md border border-border bg-background px-4 py-2.5 font-semibold text-foreground transition hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Email Support
              </a>
              <a
                href="tel:+18009996343"
                className="inline-flex min-h-11 items-center rounded-md bg-primary px-4 py-2.5 font-semibold text-primary-foreground transition hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Call Us
              </a>
            </div>
          </div>
        </div>

        {/* Quick Links */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[
            { title: 'Documentation', href: '/docs', icon: '📚' },
            { title: 'Status Page', href: '/status', icon: '📊' },
            { title: 'API Reference', href: '/api-docs', icon: '🔌' },
            { title: 'Changelog', href: '/changelog', icon: '📝' },
            { title: 'Community', href: '/community', icon: '👥' },
            { title: 'Feedback', href: '/feedback', icon: '💡' },
          ].map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="surface-glass rounded-lg border border-border p-4 text-center text-foreground transition hover:border-ring/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <div className="text-3xl">{link.icon}</div>
              <h4 className="mt-2 font-semibold text-foreground">{link.title}</h4>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
