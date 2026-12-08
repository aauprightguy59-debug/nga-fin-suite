const { execFileSync } = require('child_process');

const repo = __dirname;
const remoteUrl = 'https://github.com/aauprightguy59-debug/nga-fin-suite.git';

function git(args) {
  return execFileSync('git', ['-C', repo, ...args], {
    stdio: 'inherit',
  });
}

try {
  git(['remote', 'get-url', 'origin']);
} catch {
  git(['remote', 'add', 'origin', remoteUrl]);
}

git(['add', '-A']);

try {
  git(['diff', '--cached', '--quiet']);
  console.log('No staged changes to commit.');
} catch {
  git(['-c', 'user.name=GitHub Copilot', '-c', 'user.email=copilot@github.com', 'commit', '-m', 'Update NGA Fin Suite']);
}

git(['push', '-u', 'origin', 'HEAD']);
