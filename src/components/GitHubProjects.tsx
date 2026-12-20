const profile = 'https://github.com/JOEL-JOSEPH-KB';

const projects = [
  ['WillItOpen', 'Python', 'Check a project folder or ZIP for missing files, broken links and undeclared dependencies before sharing it.'],
  ['Formember', 'JavaScript', 'Recover lost form answers and compare drafts in Chrome and Edge. Drafts are encrypted locally.'],
  ['JOEL-JOSEPH-KB.github.io', 'TypeScript', 'The source for this research portfolio, including its interactive 3D scenes.'],
];

// Each entry links to a public upstream commit authored by Joel.
const contributions = [
  ['rdkit/rdkit', '3e2e4b58332b18cd4a8cf0973ef09e00592ec2e9', 'Prevented integer overflow in Butina clustering distances.'],
  ['MultiQC/MultiQC', '83c3deef8ebdd2d7a1841ffcb5a12b2454b1fa5c', 'Fixed overflow in pairwise Euclidean distance calculations.'],
  ['Electrostatics/pdb2pqr', '54e69cf89fc27aecb7982da50f6a4117350eedc9', 'Restored per-processor APBS input files in split mode.'],
  ['jensengroup/propka', 'd45a082b3e23ff29bc4aa260c80f9c13f685a55b', 'Handled rounding errors in angles between collinear vectors.'],
  ['ParmEd/ParmEd', 'ea32b47be30766c692d3079ee461cd0e7ad04374', 'Fixed bond matching when MOL2 atom records are reordered.'],
  ['mdshw5/pyfaidx', 'f1a904e066a43e02988714557ab5011c44be267b', 'Reduced memory use when generating BED and chromosome size data.'],
  ['pytest-dev/pytest', '1772f209c46760cfca593b7ddc65a5545357632b', 'Clarified how test selection matches paths and class names.'],
  ['pypa/virtualenv', 'aac5f640f413007e84af51391e908d147bc01a85', 'Documented how to run Python without activation in PowerShell.'],
  ['executablebooks/markdown-it-py', 'f82b059f577a8b29ac1aca83311608f743dc5d8a', 'Fixed the loss of child tokens during Markdown parsing.'],
  ['scikit-build/scikit-build-core', '02d10da96eb45cc6b906b233bbefac217231f4eb', 'Documented a missing header issue in Windows CPython builds.'],
];

export default function GitHubProjects() {
  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h4 className="font-semibold text-white">Top repositories</h4>
        <a href={profile} target="_blank" rel="noreferrer" className="text-sm text-primary hover:underline">@JOEL-JOSEPH-KB ↗</a>
      </div>
      <div className="grid gap-3 md:grid-cols-3">
        {projects.map(([name, language, description]) => (
          <a key={name} href={profile + '/' + name} target="_blank" rel="noreferrer"
            className="min-w-0 rounded-xl border border-dark-border bg-dark-lighter p-4 hover:border-primary">
            <div className="text-xs font-mono text-gray-400">{language}</div>
            <div className="my-2 text-sm font-semibold text-primary wrap-anywhere">{name} ↗</div>
            <p className="text-sm leading-relaxed">{description}</p>
          </a>
        ))}
      </div>
      <h4 className="mt-7 mb-2 font-semibold text-white">Open-source contributions</h4>
      <div className="grid gap-x-6 md:grid-cols-2">
        {contributions.map(([repo, sha, summary]) => (
          <div key={repo} className="border-t border-dark-border py-4 text-sm">
            <a href={'https://github.com/' + repo} target="_blank" rel="noreferrer"
              className="font-semibold text-white hover:underline wrap-anywhere">{repo} ↗</a>
            <p className="my-1 text-gray-400">{summary}</p>
            <a href={`https://github.com/${repo}/commit/${sha}`} target="_blank" rel="noreferrer"
              aria-label={`View my commit to ${repo}`} className="text-xs font-medium text-primary hover:underline">My commit ↗</a>
          </div>
        ))}
      </div>
    </>
  );
}
