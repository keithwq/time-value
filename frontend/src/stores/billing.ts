import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import * as api from '@/services/api';

export interface PaidEntitlement {
  product_code: 'theme_expansion' | 'memoir_expansion';
  story_id: number;
  status: 'active' | 'consumed';
}

export interface EntitlementSummary {
  free_generation: {
    available: boolean;
  };
  free_polish: {
    available: boolean;
    used: boolean;
    max_story_chars: number;
  };
  paid_entitlements: PaidEntitlement[];
}

const defaultSummary: EntitlementSummary = {
  free_generation: {
    available: true,
  },
  free_polish: {
    available: false,
    used: false,
    max_story_chars: 1500,
  },
  paid_entitlements: [],
};

export const useBillingStore = defineStore('billing', () => {
  const summary = ref<EntitlementSummary>({ ...defaultSummary });
  const isLoading = ref(false);
  const error = ref<string | null>(null);

  const activeEntitlements = computed(() =>
    summary.value.paid_entitlements.filter(item => item.status === 'active')
  );

  async function fetchEntitlements() {
    isLoading.value = true;
    error.value = null;

    try {
      const result = await api.getEntitlements();
      if (!result.success) {
        throw new Error(result.error || '获取权益信息失败');
      }

      summary.value = {
        ...defaultSummary,
        ...result.data,
      };

      return summary.value;
    } catch (err: any) {
      error.value = err.message || '获取权益信息失败';
      throw err;
    } finally {
      isLoading.value = false;
    }
  }

  function hasActiveEntitlement(
    storyId: number,
    productCode: 'theme_expansion' | 'memoir_expansion'
  ): boolean {
    return activeEntitlements.value.some(
      item => item.story_id === storyId && item.product_code === productCode
    );
  }

  async function purchaseAndActivate(
    storyId: number,
    productCode: 'theme_expansion' | 'memoir_expansion'
  ) {
    isLoading.value = true;
    error.value = null;

    try {
      const orderResult = await api.createOrder(productCode, storyId);
      if (!orderResult.success || !orderResult.data?.id) {
        throw new Error(orderResult.error || '创建订单失败');
      }

      const payResult = await api.markOrderPaid(orderResult.data.id);
      if (!payResult.success) {
        throw new Error(payResult.error || '订单支付失败');
      }

      await fetchEntitlements();
      return payResult.data;
    } catch (err: any) {
      error.value = err.message || '购买失败';
      throw err;
    } finally {
      isLoading.value = false;
    }
  }

  function reset() {
    summary.value = { ...defaultSummary };
    error.value = null;
    isLoading.value = false;
  }

  return {
    summary,
    isLoading,
    error,
    activeEntitlements,
    fetchEntitlements,
    hasActiveEntitlement,
    purchaseAndActivate,
    reset,
  };
});
