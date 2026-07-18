import TechIcon from './TechIcon';

interface ToolGroup {
  label: string;
  tools: Array<{ name: string; icon: string }>;
}

const TOOL_GROUPS: ToolGroup[] = [
  {
    label: 'Languages',
    tools: [
      { name: 'Python', icon: 'python' },
      { name: 'SQL', icon: 'sql' },
      { name: 'JavaScript', icon: 'javascript' },
    ],
  },
  {
    label: 'Automation',
    tools: [
      { name: 'n8n', icon: 'n8n' },
      { name: 'Power Automate', icon: 'power-automate' },
      { name: 'Zapier', icon: 'zapier' },
      { name: 'API Integration', icon: 'api-integration' },
    ],
  },
  {
    label: 'Analytics & Tools',
    tools: [
      { name: 'Power BI', icon: 'power-bi' },
      { name: 'Git', icon: 'git' },
      { name: 'Docker', icon: 'docker' },
    ],
  },
];

export default function Tools() {
  return (
    <section className="section" id="tools">
      <div className="section-inner reveal">
        <h2 className="section-heading">Tools</h2>
        <div className="tools-grid">
          {TOOL_GROUPS.map((group) => (
            <div className="tool-group" key={group.label}>
              <h3 className="tool-group-label">{group.label}</h3>
              <ul className="tool-list">
                {group.tools.map((tool) => (
                  <li key={tool.name}>
                    <TechIcon name={tool.icon} />
                    {tool.name}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
