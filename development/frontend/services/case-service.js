/**
 * MIRA Case Service
 * Handles all case-related API calls and data management
 */

(function() {
    'use strict';

    angular.module('mira.services')
        .service('CaseService', CaseService);

    CaseService.$inject = ['$http', '$q', '$log'];

    function CaseService($http, $q, $log) {
        var service = {
            getQuickReviewCases: getQuickReviewCases,
            classifyCase: classifyCase,
            addAnnotation: addAnnotation,
            saveSession: saveSession,
            getMockCases: getMockCases
        };

        return service;

        /**
         * Get Quick Review cases from the backend API
         */
        function getQuickReviewCases() {
            var deferred = $q.defer();

            // For development, use mock data
            // In production, this would call the actual API
            if (isProductionEnvironment()) {
                $http.get('/api/cases/quick-review', {
                    params: {
                        date: new Date().toISOString().split('T')[0],
                        status: 'pending'
                    }
                })
                .then(function(response) {
                    var cases = response.data.cases.map(formatCaseData);
                    deferred.resolve(cases);
                })
                .catch(function(error) {
                    $log.error('API error getting cases:', error);
                    deferred.reject(error);
                });
            } else {
                // Use mock data for development
                setTimeout(function() {
                    var mockCases = getMockCases();
                    deferred.resolve(mockCases);
                    $log.info('Using mock data for development');
                }, 500); // Simulate network delay
            }

            return deferred.promise;
        }

        /**
         * Classify a case
         */
        function classifyCase(caseId, classification, metadata) {
            var deferred = $q.defer();

            if (isProductionEnvironment()) {
                $http.post('/api/cases/' + caseId + '/classify', {
                    classification: classification,
                    reviewDuration: metadata.reviewDuration,
                    timestamp: metadata.timestamp,
                    reviewer: metadata.reviewer
                })
                .then(function(response) {
                    deferred.resolve(response.data);
                })
                .catch(function(error) {
                    $log.error('API error classifying case:', error);
                    deferred.reject(error);
                });
            } else {
                // Mock successful classification
                setTimeout(function() {
                    deferred.resolve({ success: true });
                    $log.info('Mock classification saved for case:', caseId);
                }, 200);
            }

            return deferred.promise;
        }

        /**
         * Add annotation to a case
         */
        function addAnnotation(caseId, annotation) {
            var deferred = $q.defer();

            if (isProductionEnvironment()) {
                $http.post('/api/cases/' + caseId + '/annotate', annotation)
                .then(function(response) {
                    deferred.resolve(response.data);
                })
                .catch(function(error) {
                    $log.error('API error adding annotation:', error);
                    deferred.reject(error);
                });
            } else {
                // Mock successful annotation
                setTimeout(function() {
                    deferred.resolve({ success: true });
                    $log.info('Mock annotation saved for case:', caseId);
                }, 200);
            }

            return deferred.promise;
        }

        /**
         * Save session data
         */
        function saveSession(sessionData) {
            var deferred = $q.defer();

            if (isProductionEnvironment()) {
                $http.post('/api/sessions/slideshow-complete', sessionData)
                .then(function(response) {
                    deferred.resolve(response.data);
                })
                .catch(function(error) {
                    $log.error('API error saving session:', error);
                    deferred.reject(error);
                });
            } else {
                // Mock successful session save
                setTimeout(function() {
                    deferred.resolve({ success: true });
                    $log.info('Mock session saved');
                }, 300);
            }

            return deferred.promise;
        }

        /**
         * Generate mock cases for development
         */
        function getMockCases() {
            return [
                {
                    caseId: 'CASE_001',
                    patientId: 'PAT001',
                    treatmentSite: 'Brain',
                    treatmentDate: '2025-09-14',
                    shiftMagnitude: 0.92,
                    videoPath: 'videos/slideshow/27.08.2025_03.50.58_REC.mp4',
                    shiftVectors: [
                        { x: 45, y: 35, direction: 'right', magnitude: 0.8 },
                        { x: 60, y: 50, direction: 'up', magnitude: 0.5 }
                    ],
                    reviewDuration: 10,
                    priority: 'normal',
                    metadata: {
                        machineId: 'LIN001',
                        treatmentTime: '14:30',
                        technique: 'VMAT'
                    }
                },
                {
                    caseId: 'CASE_002',
                    patientId: 'PAT002',
                    treatmentSite: 'Lung',
                    treatmentDate: '2025-09-14',
                    shiftMagnitude: 1.15,
                    videoPath: 'videos/slideshow/28.08.2025_01.27.22_REC.mp4',
                    shiftVectors: [
                        { x: 30, y: 70, direction: 'down', magnitude: 1.1 }
                    ],
                    reviewDuration: 15,
                    priority: 'high',
                    metadata: {
                        machineId: 'LIN002',
                        treatmentTime: '15:45',
                        technique: 'SBRT'
                    }
                },
                {
                    caseId: 'CASE_003',
                    patientId: 'PAT003',
                    treatmentSite: 'Prostate',
                    treatmentDate: '2025-09-14',
                    shiftMagnitude: 0.88,
                    videoPath: 'videos/slideshow/29.08.2025_05.17.16_REC.mp4',
                    shiftVectors: [
                        { x: 55, y: 45, direction: 'left', magnitude: 0.6 },
                        { x: 40, y: 55, direction: 'up', magnitude: 0.4 }
                    ],
                    reviewDuration: 8,
                    priority: 'normal',
                    metadata: {
                        machineId: 'LIN001',
                        treatmentTime: '16:15',
                        technique: 'IMRT'
                    }
                },
                {
                    caseId: 'CASE_004',
                    patientId: 'PAT004',
                    treatmentSite: 'Head & Neck',
                    treatmentDate: '2025-09-14',
                    shiftMagnitude: 1.05,
                    videoPath: 'videos/slideshow/27.08.2025_03.50.58_REC.mp4',
                    shiftVectors: [
                        { x: 35, y: 25, direction: 'right', magnitude: 0.9 },
                        { x: 65, y: 75, direction: 'down', magnitude: 0.7 }
                    ],
                    reviewDuration: 12,
                    priority: 'high',
                    metadata: {
                        machineId: 'LIN003',
                        treatmentTime: '17:00',
                        technique: 'VMAT'
                    }
                },
                {
                    caseId: 'CASE_005',
                    patientId: 'PAT005',
                    treatmentSite: 'Breast',
                    treatmentDate: '2025-09-14',
                    shiftMagnitude: 0.75,
                    videoPath: 'videos/slideshow/28.08.2025_01.27.22_REC.mp4',
                    shiftVectors: [
                        { x: 50, y: 40, direction: 'up', magnitude: 0.7 }
                    ],
                    reviewDuration: 8,
                    priority: 'normal',
                    metadata: {
                        machineId: 'LIN002',
                        treatmentTime: '17:30',
                        technique: '3D-CRT'
                    }
                }
            ];
        }

        /**
         * Format case data from API response
         */
        function formatCaseData(rawCase) {
            return {
                caseId: rawCase.id,
                patientId: rawCase.patient_id,
                treatmentSite: rawCase.treatment_site,
                treatmentDate: rawCase.treatment_date,
                shiftMagnitude: calculateShiftMagnitude(rawCase.shift_vectors),
                videoPath: '/api/videos/slideshow/' + rawCase.id + '.mp4',
                shiftVectors: formatShiftVectors(rawCase.shift_vectors),
                reviewDuration: rawCase.default_review_duration || 10,
                priority: rawCase.priority || 'normal',
                metadata: {
                    machineId: rawCase.machine_id,
                    treatmentTime: rawCase.treatment_time,
                    technique: rawCase.technique
                }
            };
        }

        /**
         * Calculate shift magnitude from vectors
         */
        function calculateShiftMagnitude(shiftVectors) {
            if (!shiftVectors || shiftVectors.length === 0) {
                return 0;
            }

            var totalMagnitude = 0;
            shiftVectors.forEach(function(vector) {
                totalMagnitude += Math.pow(vector.magnitude, 2);
            });

            return Math.sqrt(totalMagnitude);
        }

        /**
         * Format shift vectors for display
         */
        function formatShiftVectors(rawVectors) {
            if (!rawVectors) return [];

            return rawVectors.map(function(vector) {
                return {
                    x: vector.display_x || 50,
                    y: vector.display_y || 50,
                    direction: vector.direction || 'right',
                    magnitude: vector.magnitude,
                    type: vector.type || 'translation'
                };
            });
        }

        /**
         * Check if running in production environment
         */
        function isProductionEnvironment() {
            return window.location.hostname !== 'localhost' &&
                   window.location.hostname !== '127.0.0.1' &&
                   !window.location.hostname.includes('dev');
        }
    }
})();