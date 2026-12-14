const {
  awscdk,
  JsonPatch,
  javascript,
} = require('projen');
const { ReleaseTrigger } = require('projen/lib/release');

const project = new awscdk.AwsCdkConstructLibrary({
  author: 'Sven Kirschbaum',
  authorAddress: 'sven@kirschbaum.me',
  defaultReleaseBranch: 'main',
  name: '@fallobst22/cdk-cross-account-route53',
  description: 'CDK Construct to allow creation of Route 53 records in a different account',
  repositoryUrl: 'https://github.com/SvenKirschbaum/cdk-cross-account-route53',
  cdkVersion: 'v2.259.0',
  jsiiVersion: '~5.9.0',
  keywords: [
    'aws',
    'aws-cdk',
    'awscdk',
    'cdk',
    'route53',
    'cross-account',
    'role',
    'records',
  ],
  devDeps: [
    '@aws-sdk/client-route-53',
    '@aws-sdk/client-sts',
    '@aws-sdk/credential-providers',
    '@types/aws-lambda',
    'typescript-native@npm:typescript@7.0.2',
  ],
  renovatebot: true,
  renovatebotOptions: {
    overrideConfig: {
      'extends': [
        'github>SvenKirschbaum/renovate-config',
      ],
      'lockFileMaintenance': {
        enabled: false,
      },
      'github-actions': {
        enabled: false,
      },
    },
  },
  depsUpgrade: false,
  githubOptions: {
    mergify: false,
  },
  releaseTrigger: ReleaseTrigger.scheduled({
    schedule: '15 20 * * 6',
  }),
  workflowNodeVersion: '24.x',
  npmTrustedPublishing: true,
  tsconfigDev: {
    compilerOptions: {
      isolatedModules: true,
    },
  },
});

new javascript.UpgradeDependencies(project, {
  include: ['projen'],
  taskName: 'upgrade-projen',
  workflow: true,
});

project.eslint?.allowDefaultProjectFiles('.projenrc.js');

// jsii builds the package; ts-jest and ESLint continue using the JavaScript compiler API.
project.addDevDeps('typescript@6.0.3', '@typescript-eslint/eslint-plugin@^8.75.0', '@typescript-eslint/parser@^8.75.0');
project.compileTask.prependExec('node node_modules/typescript-native/bin/tsc --noEmit');
// The PR title validator reads metadata and does not modify the pull request.
project.tryFindObjectFile('.github/workflows/pull-request-lint.yml').patch(
  JsonPatch.replace('/jobs/validate/permissions/pull-requests', 'read'),
);

// Remove default options defined via parent template
project.tryFindObjectFile('renovate.json5').patch(
  JsonPatch.remove('/packageRules'),
  JsonPatch.remove('/schedule'),
);
// project.tryFindObjectFile('.mergify.yml').patch();
project.synth();
