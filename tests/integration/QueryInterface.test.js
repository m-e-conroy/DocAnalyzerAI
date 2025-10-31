import { describe, it, expect, beforeEach } from 'vitest';
import { mount } from '@vue/test-utils';
import QueryInterface from '@/components/QueryInterface.vue';
import { createPinia, setActivePinia } from 'pinia';

describe('QueryInterface Component', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
  });

  it('should render correctly', () => {
    const wrapper = mount(QueryInterface);
    
    expect(wrapper.find('textarea').exists()).toBe(true);
    expect(wrapper.find('select').exists()).toBe(true);
  });

  it('should update query text', async () => {
    const wrapper = mount(QueryInterface);
    const textarea = wrapper.find('textarea');
    
    await textarea.setValue('Test query');
    
    expect(wrapper.vm.query).toBe('Test query');
  });

  it('should emit submit event', async () => {
    const wrapper = mount(QueryInterface);
    
    await wrapper.find('textarea').setValue('Test query');
    await wrapper.find('form').trigger('submit.prevent');
    
    expect(wrapper.emitted('submit')).toBeTruthy();
    expect(wrapper.emitted('submit')[0]).toEqual([{
      query: 'Test query',
      format: 'text'
    }]);
  });

  it('should not submit empty query', async () => {
    const wrapper = mount(QueryInterface);
    
    await wrapper.find('form').trigger('submit.prevent');
    
    expect(wrapper.emitted('submit')).toBeFalsy();
  });

  it('should select output format', async () => {
    const wrapper = mount(QueryInterface);
    const select = wrapper.find('select');
    
    await select.setValue('table');
    
    expect(wrapper.vm.format).toBe('table');
  });

  it('should handle quick query selection', async () => {
    const wrapper = mount(QueryInterface);
    
    // Simulate quick query click
    wrapper.vm.selectQuickQuery('Summarize this document');
    
    expect(wrapper.vm.query).toBe('Summarize this document');
  });

  it('should show processing state', async () => {
    const wrapper = mount(QueryInterface, {
      props: {
        processing: true
      }
    });
    
    const submitButton = wrapper.find('button[type="submit"]');
    expect(submitButton.attributes('disabled')).toBeDefined();
  });

  it('should clear query', async () => {
    const wrapper = mount(QueryInterface);
    
    await wrapper.find('textarea').setValue('Test query');
    wrapper.vm.clearQuery();
    
    expect(wrapper.vm.query).toBe('');
  });
});
