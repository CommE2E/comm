// @flow

import {
  type ReportStoreOperation,
  reportStoreOpsHandlers,
} from './report-store-ops.js';
import type { MediaMission } from '../types/media-types.js';
import {
  type ClientReportCreationRequest,
  type MediaMissionReportCreationRequest,
  reportTypes,
} from '../types/report-types.js';

const defaultReport: {
  +type: 3,
  +time: number,
  +mediaMission: MediaMission,
} = {
  type: reportTypes.MEDIA_MISSION,
  time: Date.now(),
  mediaMission: {
    steps: [],
    result: { success: true },
    totalTime: 0,
    userTime: 0,
  },
};

const defaultMockReportWeb: MediaMissionReportCreationRequest = {
  platformDetails: { platform: 'web' },
  ...defaultReport,
};

const defaultMockReportIos: MediaMissionReportCreationRequest = {
  platformDetails: { platform: 'ios' },
  ...defaultReport,
};

const mockReports: $ReadOnlyArray<ClientReportCreationRequest> = [
  {
    ...defaultMockReportWeb,
    id: '1',
  },
  {
    ...defaultMockReportWeb,
    id: '2',
  },
  {
    ...defaultMockReportWeb,
    id: '3',
  },
];

const sortReports = (
  queuedReports: $ReadOnlyArray<ClientReportCreationRequest>,
): $ReadOnlyArray<ClientReportCreationRequest> => {
  return [...queuedReports].sort(
    (a: ClientReportCreationRequest, b: ClientReportCreationRequest) =>
      a.id.localeCompare(b.id),
  );
};

const { processStoreOperations: processReportStoreOperations } =
  reportStoreOpsHandlers;

describe('processReportStoreOperations', () => {
  it('should return the original reports if no operations are processed', () => {
    const reportStoreOps: ReportStoreOperation[] = [];
    const processedReports = processReportStoreOperations(
      mockReports,
      reportStoreOps,
    );
    expect(processedReports).toEqual(mockReports);
  });

  it('should replace the report with the given id', () => {
    const reportStoreOps: ReportStoreOperation[] = [
      {
        type: 'replace_report',
        payload: {
          report: {
            ...defaultMockReportIos,
            id: '2',
          },
        },
      },
    ];
    const expectedReports: $ReadOnlyArray<ClientReportCreationRequest> = [
      {
        ...defaultMockReportWeb,
        id: '1',
      },
      {
        ...defaultMockReportIos,
        id: '2',
      },
      {
        ...defaultMockReportWeb,
        id: '3',
      },
    ];
    const processedReports = processReportStoreOperations(
      mockReports,
      reportStoreOps,
    );

    expect(sortReports(processedReports)).toEqual(sortReports(expectedReports));
  });

  it('should handle an empty reports with replace operation', () => {
    const reportStoreOps: ReportStoreOperation[] = [
      {
        type: 'replace_report',
        payload: {
          report: {
            ...defaultMockReportWeb,
            id: '1',
          },
        },
      },
    ];
    const expectedReports: $ReadOnlyArray<ClientReportCreationRequest> = [
      {
        ...defaultMockReportWeb,
        id: '1',
      },
    ];

    const processedReports = processReportStoreOperations([], reportStoreOps);
    expect(processedReports).toEqual(expectedReports);
  });

  it('should remove reports with given ids', () => {
    const reportStoreOps: ReportStoreOperation[] = [
      {
        type: 'remove_reports',
        payload: {
          ids: ['1', '2'],
        },
      },
    ];
    const expectedReports: $ReadOnlyArray<ClientReportCreationRequest> = [
      {
        ...defaultMockReportWeb,
        id: '3',
      },
    ];
    const processedReports = processReportStoreOperations(
      mockReports,
      reportStoreOps,
    );
    expect(processedReports).toEqual(expectedReports);
  });

  it('should handle empty reports with remove_reports operation', () => {
    const reportStoreOps: ReportStoreOperation[] = [
      {
        type: 'remove_reports',
        payload: {
          ids: ['1', '2'],
        },
      },
    ];

    const processedReports = processReportStoreOperations([], reportStoreOps);
    expect(processedReports).toEqual([]);
  });

  it('should remove all reports', () => {
    const reportStoreOps: ReportStoreOperation[] = [
      {
        type: 'remove_all_reports',
      },
    ];
    const processedReports = processReportStoreOperations(
      mockReports,
      reportStoreOps,
    );
    expect(processedReports).toEqual([]);
  });

  it('should handle empty reports with remove_all_reports operation', () => {
    const reportStoreOps: ReportStoreOperation[] = [
      {
        type: 'remove_all_reports',
      },
    ];

    const processedReports = processReportStoreOperations([], reportStoreOps);
    expect(processedReports).toEqual([]);
  });
});
