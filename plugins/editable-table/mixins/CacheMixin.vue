<script>
  const CACHE_INTERVAL_TIME = 3000;

  export default {
    data() {
      return {
        storageKey: window.location.href,
        cacheIntervalID: null
      };
    },

    methods: {
      startCaching() {
        this.cacheIntervalID = setInterval(() => {
          sessionStorage.setItem(this.storageKey, JSON.stringify(this.tableData));
        }, CACHE_INTERVAL_TIME);
      },
      stopCaching() {
        clearInterval(this.cacheIntervalID);
      },
      getFromCache() {
        const data = sessionStorage.getItem(this.storageKey);
        return JSON.parse(data);
      }
    }
  };
</script>
