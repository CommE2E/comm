const servicesEnvironments = Object.freeze({
  production: 'production',
  staging: 'staging',
});

const servicesEnvironmentValues = Object.values(servicesEnvironments);
function parseServicesEnvironmentOrThrow(servicesEnvironment, source) {
  if (servicesEnvironmentValues.includes(servicesEnvironment)) {
    return servicesEnvironment;
  }
  throw new Error(
    `Invalid services environment from ${source}: ` +
      `\`${servicesEnvironment}\`. Expected one of: ` +
      servicesEnvironmentValues.join(', '),
  );
}

function getServicesEnvironmentConfig() {
  try {
    return require('../facts/services-environment.json');
  } catch (e) {
    if (
      (e.code === 'MODULE_NOT_FOUND' &&
        e.message.includes('services-environment.json')) ||
      // Metro omits the optional module's name in production bundles.
      e.message === "Cannot find module '../facts/services-environment.json'" ||
      e.message === 'Cannot find module' ||
      e.message.includes('Requiring unknown module')
    ) {
      return null;
    }
    throw new Error(`Could not parse services-environment.json: ${e.message}`);
  }
}

function resolveServicesEnvironment() {
  const parsedConfig = getServicesEnvironmentConfig();
  if (parsedConfig === null) {
    return servicesEnvironments.production;
  }
  if (
    parsedConfig?.environment === null ||
    parsedConfig?.environment === undefined
  ) {
    throw new Error(`Missing \`environment\` in services-environment.json`);
  }
  return parseServicesEnvironmentOrThrow(
    parsedConfig.environment,
    `services-environment.json (\`environment\`)`,
  );
}

module.exports = {
  servicesEnvironments,
  resolveServicesEnvironment,
};
