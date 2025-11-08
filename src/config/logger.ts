// Helper function to log errors with details
export const logError = (context: string, error: any, additionalInfo?: any) => {
    console.error(`[${new Date().toISOString()}] Error in ${context}:`, {
        message: error.message,
        stack: error.stack,
        name: error.name,
        statusCode: error.statusCode,
        ...additionalInfo
    });
};