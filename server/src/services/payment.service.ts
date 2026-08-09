export class PaymentService {
  /**
   * Process mock payment transaction
   */
  async processMockPayment(simulationStatus: 'SUCCESS' | 'FAILURE'): Promise<{ success: boolean; message: string }> {
    if (simulationStatus === 'FAILURE') {
      return {
        success: false,
        message: 'Mock payment declined by issuing bank. Transaction aborted.',
      };
    }

    return {
      success: true,
      message: 'Mock payment authorized successfully.',
    };
  }
}

export const paymentService = new PaymentService();
