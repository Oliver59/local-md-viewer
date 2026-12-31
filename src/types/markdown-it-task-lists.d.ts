declare module 'markdown-it-task-lists' {
  import type MarkdownIt from 'markdown-it';

  interface TaskListsOptions {
    /** 是否允许勾选复选框（默认 false，只读禁用） */
    enabled?: boolean;
    /** 是否使用 <label> 包裹任务项文本 */
    label?: boolean;
    /** 是否将 <label> 置于复选框之后 */
    labelAfter?: boolean;
  }

  const taskLists: MarkdownIt.PluginWithOptions<TaskListsOptions>;
  export default taskLists;
}
