import React, { useState, useEffect } from "react";
import {
  Edit2,
  Trash2,
  Eye,
  Plus,
  ToggleLeft,
  ToggleRight,
  ChevronLeft,
  ChevronRight,
  Filter,
  Download,
} from "lucide-react";
import {
  chatbotRulesApi,
  ChatbotRule,
  filterRules,
  paginateRules,
  RULE_TYPES,
  SEND_TO_OPTIONS,
  RuleFilters,
} from "../../lib/chatbot-rules-api";
import RuleModal from "./RuleModal";
import MediaUploadGuide from "../ui/MediaUploadGuide";
import ImageUploadTutorial from "../ui/ImageUploadTutorial";

interface RulesManagementProps {
  searchQuery: string;
}

const RulesManagement: React.FC<RulesManagementProps> = ({ searchQuery }) => {
  const [rules, setRules] = useState<ChatbotRule[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedRules, setSelectedRules] = useState<number[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(10);
  const [showModal, setShowModal] = useState(false);
  const [editingRule, setEditingRule] = useState<ChatbotRule | null>(null);
  const [filters, setFilters] = useState<RuleFilters>({});
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    loadRules();
  }, []);

  useEffect(() => {
    setFilters((prev) => ({ ...prev, search: searchQuery }));
    setCurrentPage(1);
  }, [searchQuery]);

  const loadRules = async () => {
    try {
      setLoading(true);
      const fetchedRules = await chatbotRulesApi.getRules();
      setRules(fetchedRules);
    } catch (err) {
      setError("Failed to load rules");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleStatus = async (id: number) => {
    try {
      const updatedRule = await chatbotRulesApi.toggleRuleStatus(id);
      setRules(rules.map((rule) => (rule.id === id ? updatedRule : rule)));
    } catch (err) {
      setError("Failed to update rule status");
      console.error(err);
    }
  };

  const handleDeleteRule = async (id: number) => {
    if (!window.confirm("Are you sure you want to delete this rule?")) {
      return;
    }

    try {
      await chatbotRulesApi.deleteRule(id);
      setRules(rules.filter((rule) => rule.id !== id));
      setSelectedRules(selectedRules.filter((ruleId) => ruleId !== id));
    } catch (err) {
      setError("Failed to delete rule");
      console.error(err);
    }
  };

  const handleEditRule = (rule: ChatbotRule) => {
    setEditingRule(rule);
    setShowModal(true);
  };

  const handleCreateRule = () => {
    setEditingRule(null);
    setShowModal(true);
  };

  const handleRuleSaved = () => {
    setShowModal(false);
    setEditingRule(null);
    loadRules();
  };

  const handleSelectRule = (id: number) => {
    setSelectedRules((prev) =>
      prev.includes(id)
        ? prev.filter((ruleId) => ruleId !== id)
        : [...prev, id],
    );
  };

  const handleSelectAll = () => {
    if (selectedRules.length === filteredRules.rules.length) {
      setSelectedRules([]);
    } else {
      setSelectedRules(filteredRules.rules.map((rule) => rule.id));
    }
  };

  const handleBulkDelete = async () => {
    if (selectedRules.length === 0) return;

    if (
      !window.confirm(
        `Are you sure you want to delete ${selectedRules.length} selected rules?`,
      )
    ) {
      return;
    }

    try {
      await Promise.all(
        selectedRules.map((id) => chatbotRulesApi.deleteRule(id)),
      );
      setRules(rules.filter((rule) => !selectedRules.includes(rule.id)));
      setSelectedRules([]);
    } catch (err) {
      setError("Failed to delete selected rules");
      console.error(err);
    }
  };

  // Apply filters and pagination
  const filteredRulesData = filterRules(rules, filters);
  const filteredRules = paginateRules(filteredRulesData, currentPage, pageSize);

  const getTypeIcon = (type: ChatbotRule["type"]) => {
    const typeConfig = RULE_TYPES.find((t) => t.value === type);
    return typeConfig?.label || type;
  };

  const getSendToIcon = (sendTo: ChatbotRule["send_to"]) => {
    const sendToConfig = SEND_TO_OPTIONS.find((s) => s.value === sendTo);
    return sendToConfig?.label || sendTo;
  };

  if (loading) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-16 bg-gray-200 rounded"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      {error && (
        <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-md">
          <p className="text-red-600">{error}</p>
        </div>
      )}

      {/* Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between mb-6 gap-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
          <button
            onClick={handleCreateRule}
            className="flex items-center justify-center space-x-2 px-4 sm:px-6 py-3 bg-green-500 hover:bg-green-600 text-white rounded-lg font-medium transition-colors shadow-sm w-full sm:w-auto"
          >
            <Plus className="h-4 w-4" />
            <span>Add New Rule</span>
          </button>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center justify-center space-x-2 px-3 sm:px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors flex-1 sm:flex-none"
            >
              <Filter className="h-4 w-4" />
              <span className="hidden sm:inline">Filters</span>
            </button>

            {selectedRules.length > 0 && (
              <button
                onClick={handleBulkDelete}
                className="flex items-center justify-center space-x-1 sm:space-x-2 px-2 sm:px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors text-xs sm:text-sm"
              >
                <Trash2 className="h-4 w-4" />
                <span className="hidden sm:inline">Delete Selected ({selectedRules.length})</span>
                <span className="sm:hidden">Delete ({selectedRules.length})</span>
              </button>
            )}
          </div>
        </div>

        <div className="flex items-center justify-end gap-2">
          <ImageUploadTutorial context="rules" />
          <button className="flex items-center space-x-2 px-3 py-2 text-sm border border-gray-300 rounded-md hover:bg-gray-50 transition-colors">
            <Download className="h-4 w-4" />
            <span className="hidden sm:inline">Export</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      {showFilters && (
        <div className="mb-6 p-4 bg-gray-50 rounded-md">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <select
              value={filters.type || ""}
              onChange={(e) =>
                setFilters({ ...filters, type: e.target.value as any })
              }
              className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
            >
              <option value="">All Types</option>
              {RULE_TYPES.map((type) => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </select>

            <select
              value={filters.send_to || ""}
              onChange={(e) =>
                setFilters({ ...filters, send_to: e.target.value as any })
              }
              className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
            >
              <option value="">All Channels</option>
              {SEND_TO_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>

            <select
              value={
                filters.status !== undefined ? filters.status.toString() : ""
              }
              onChange={(e) =>
                setFilters({
                  ...filters,
                  status: e.target.value
                    ? e.target.value === "true"
                    : undefined,
                })
              }
              className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
            >
              <option value="">All Status</option>
              <option value="true">Active</option>
              <option value="false">Inactive</option>
            </select>

            <button
              onClick={() => setFilters({})}
              className="px-4 py-2 text-sm text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50 sm:col-span-2 lg:col-span-1"
            >
              Clear Filters
            </button>
          </div>
        </div>
      )}

      {/* Rules Table */}
      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-2 sm:px-4 py-3 text-left w-8 sm:w-12">
                  <input
                    type="checkbox"
                    checked={
                      filteredRules.rules.length > 0 &&
                      selectedRules.length === filteredRules.rules.length
                    }
                    onChange={handleSelectAll}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                  />
                </th>
                <th className="px-2 sm:px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider min-w-[120px]">
                  Name
                </th>
                <th className="px-2 sm:px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider min-w-[100px] hidden sm:table-cell">
                  Keywords
                </th>
                <th className="px-2 sm:px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider min-w-[80px] hidden lg:table-cell">
                  Next Bot
                </th>
                <th className="px-2 sm:px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider min-w-[60px] hidden lg:table-cell">
                  Sent
                </th>
                <th className="px-2 sm:px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider min-w-[80px]">
                  Status
                </th>
                <th className="px-2 sm:px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider min-w-[70px] hidden md:table-cell">
                  Type
                </th>
                <th className="px-2 sm:px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider min-w-[80px] hidden lg:table-cell">
                  Send To
                </th>
                <th className="px-2 sm:px-4 py-3 text-right text-xs font-semibold text-gray-600 uppercase tracking-wider w-16 sm:w-20">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-100">
              {filteredRules.rules.map((rule) => (
                <tr
                  key={rule.id}
                  className="hover:bg-gray-50 transition-colors cursor-pointer"
                >
                  <td className="px-2 sm:px-4 py-3 sm:py-4">
                    <input
                      type="checkbox"
                      checked={selectedRules.includes(rule.id)}
                      onChange={() => handleSelectRule(rule.id)}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                    />
                  </td>
                  <td className="px-2 sm:px-4 py-3 sm:py-4">
                    <div className="text-sm font-semibold text-gray-900 truncate max-w-[120px] sm:max-w-none">
                      {rule.name}
                    </div>
                    <div className="text-xs text-gray-500 mt-1 sm:hidden">
                      {rule.keywords.slice(0, 1).map((keyword, index) => (
                        <span key={index} className="inline-flex items-center px-1 py-0.5 text-xs bg-blue-50 text-blue-700 rounded mr-1">
                          {keyword}
                        </span>
                      ))}
                      {rule.keywords.length > 1 && <span>+{rule.keywords.length - 1}</span>}
                    </div>
                    <div className="text-xs text-gray-500 mt-1 hidden sm:block">
                      Automated Response
                    </div>
                  </td>
                  <td className="px-2 sm:px-4 py-3 sm:py-4 hidden sm:table-cell">
                    <div className="flex flex-wrap gap-1 max-w-xs">
                      {rule.keywords.slice(0, 2).map((keyword, index) => (
                        <span
                          key={index}
                          className="inline-flex items-center px-2 py-1 text-xs font-medium bg-blue-50 text-blue-700 rounded-md border"
                        >
                          {keyword}
                        </span>
                      ))}
                      {rule.keywords.length > 2 && (
                        <span className="text-xs text-gray-500 px-2 py-1">
                          +{rule.keywords.length - 2}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-2 sm:px-4 py-3 sm:py-4 text-sm text-gray-600 hidden lg:table-cell">
                    {rule.next_bot || "order"}
                  </td>
                  <td className="px-2 sm:px-4 py-3 sm:py-4 text-sm text-gray-600 hidden lg:table-cell">0</td>
                  <td className="px-2 sm:px-4 py-3 sm:py-4">
                    <button
                      onClick={() => handleToggleStatus(rule.id)}
                      className="flex items-center focus:outline-none"
                    >
                      <div
                        className={`w-8 h-5 sm:w-10 sm:h-6 rounded-full transition-colors ${rule.status ? "bg-green-500" : "bg-gray-300"} relative`}
                      >
                        <div
                          className={`w-3 h-3 sm:w-4 sm:h-4 bg-white rounded-full absolute top-1 transition-transform ${rule.status ? "translate-x-4 sm:translate-x-5" : "translate-x-1"}`}
                        ></div>
                      </div>
                    </button>
                  </td>
                  <td className="px-2 sm:px-4 py-3 sm:py-4 hidden md:table-cell">
                    <span
                      className={`inline-flex items-center px-2 py-1 text-xs font-medium rounded-full ${
                        rule.type === "text"
                          ? "bg-blue-100 text-blue-800"
                          : rule.type === "image"
                            ? "bg-green-100 text-green-800"
                            : rule.type === "video"
                              ? "bg-purple-100 text-purple-800"
                              : "bg-gray-100 text-gray-800"
                      }`}
                    >
                      {getTypeIcon(rule.type)}
                    </span>
                  </td>
                  <td className="px-2 sm:px-4 py-3 sm:py-4 hidden lg:table-cell">
                    <span className="inline-flex items-center px-2 py-1 text-xs font-medium bg-green-100 text-green-800 rounded-full">
                      {getSendToIcon(rule.send_to)}
                    </span>
                  </td>
                  <td className="px-2 sm:px-4 py-3 sm:py-4 text-right">
                    <div className="flex items-center justify-end space-x-1 sm:space-x-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleEditRule(rule);
                        }}
                        className="p-1 text-gray-400 hover:text-blue-600 transition-colors"
                        title="Edit rule"
                      >
                        <Edit2 className="h-3 w-3 sm:h-4 sm:w-4" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteRule(rule.id);
                        }}
                        className="p-1 text-gray-400 hover:text-red-600 transition-colors"
                        title="Delete rule"
                      >
                        <Trash2 className="h-3 w-3 sm:h-4 sm:w-4" />
                      </button>
                      <button
                        className="p-1 text-gray-400 hover:text-gray-600 transition-colors hidden sm:block"
                        title="More options"
                      >
                        <svg
                          className="h-4 w-4"
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
                        </svg>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredRules.rules.length === 0 && (
          <div className="text-center py-16">
            <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
              <Plus className="h-8 w-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No chatbot rules yet
            </h3>
            <p className="text-gray-500 mb-6 max-w-sm mx-auto">
              Create your first rule to start automating responses for your
              chatbot.
            </p>
            <button
              onClick={handleCreateRule}
              className="inline-flex items-center space-x-2 px-6 py-3 bg-green-500 hover:bg-green-600 text-white rounded-lg font-medium transition-colors shadow-sm"
            >
              <Plus className="h-4 w-4" />
              <span>Create your first rule</span>
            </button>
          </div>
        )}
      </div>

      {/* Pagination */}
      {filteredRules.totalPages > 1 && (
        <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="text-sm text-gray-700 text-center sm:text-left">
            Showing {(currentPage - 1) * pageSize + 1} to{" "}
            {Math.min(currentPage * pageSize, filteredRules.total)} of{" "}
            {filteredRules.total} results
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
              disabled={currentPage === 1}
              className="p-2 border border-gray-300 rounded-md disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="text-sm text-gray-700 px-2">
              Page {currentPage} of {filteredRules.totalPages}
            </span>
            <button
              onClick={() =>
                setCurrentPage(
                  Math.min(filteredRules.totalPages, currentPage + 1),
                )
              }
              disabled={currentPage === filteredRules.totalPages}
              className="p-2 border border-gray-300 rounded-md disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Media Upload Guide */}
      <MediaUploadGuide context="rules" />

      {/* Rule Modal */}
      {showModal && (
        <RuleModal
          rule={editingRule}
          onClose={() => setShowModal(false)}
          onSave={handleRuleSaved}
        />
      )}
    </div>
  );
};

export default RulesManagement;
