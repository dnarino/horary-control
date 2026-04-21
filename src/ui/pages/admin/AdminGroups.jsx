import React, { useEffect, useState } from 'react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { Card, CardHeader, CardTitle } from '../../components/Card';
import { Table, TableHeader, TableRow, TableHead, TableCell } from '../../components/Table';
import { Button } from '../../components/Button';
import { Badge } from '../../components/Badge';
import { Trash2, Users, Plus } from 'lucide-react';
import { supabaseMock } from '../../../infrastructure/supabaseMock';

export function AdminGroups() {
  const [groups, setGroups] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newGroupName, setNewGroupName] = useState('');
  
  // Selection state for managing users in a group
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [userToAdd, setUserToAdd] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    const [fetchedGroups, fetchedUsers] = await Promise.all([
      supabaseMock.getAllGroups(),
      supabaseMock.getAllUsers()
    ]);
    setGroups(fetchedGroups);
    setUsers(fetchedUsers);
    setLoading(false);
  };

  const handleCreateGroup = async (e) => {
    e.preventDefault();
    if (!newGroupName.trim()) return;
    const g = await supabaseMock.createGroup(newGroupName);
    if (g) {
      setGroups([...groups, g]);
      setNewGroupName('');
    }
  };

  const handleDeleteGroup = async (id, name) => {
    if (window.confirm(`Are you sure you want to completely delete the group '${name}'?`)) {
      const success = await supabaseMock.deleteGroup(id);
      if (success) {
        setGroups(groups.filter(g => g.id !== id));
        if (selectedGroup?.id === id) setSelectedGroup(null);
        // Refresh users to ensure group_ids are synced
        const u = await supabaseMock.getAllUsers();
        setUsers(u);
      }
    }
  };

  const handleAssignUser = async () => {
    if (!selectedGroup || !userToAdd) return;
    const success = await supabaseMock.assignUserToGroup(userToAdd, selectedGroup.id);
    if (success) {
      const u = await supabaseMock.getAllUsers();
      setUsers(u);
      setUserToAdd('');
    }
  };

  const handleRemoveUser = async (userId) => {
    if (!selectedGroup) return;
    const success = await supabaseMock.removeUserFromGroup(userId, selectedGroup.id);
    if (success) {
      const u = await supabaseMock.getAllUsers();
      setUsers(u);
    }
  };

  const getMembersInGroup = (groupId) => {
    return users.filter(u => u.group_ids?.includes(groupId));
  };

  return (
    <DashboardLayout>
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Project Workspaces</h1>
        <p className="text-slate-500 mt-1">Create groups and assign employees to isolated projects.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Groups List Panel */}
        <Card className="lg:col-span-2 flex flex-col h-[600px]">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle><Users className="w-4 h-4 text-brand-primary" /> Available Groups</CardTitle>
          </CardHeader>
          
          <div className="p-4 border-b border-slate-100 bg-slate-50">
            <form onSubmit={handleCreateGroup} className="flex gap-2">
              <input 
                type="text" 
                value={newGroupName}
                onChange={e => setNewGroupName(e.target.value)}
                placeholder="New project name..." 
                className="flex-1 px-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-brand-primary"
              />
              <Button type="submit" disabled={!newGroupName.trim()} className="shrink-0 flex items-center gap-2">
                <Plus className="w-4 h-4" /> Create
              </Button>
            </form>
          </div>

          <div className="flex-1 overflow-y-auto p-0">
            {loading ? (
              <div className="flex justify-center p-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-primary"></div>
              </div>
            ) : groups.length === 0 ? (
              <div className="p-8 text-center text-slate-500 text-sm">No groups created yet.</div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Workspace Name</TableHead>
                    <TableHead>Members</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <tbody>
                  {groups.map(g => {
                    const membersCount = getMembersInGroup(g.id).length;
                    const isSelected = selectedGroup?.id === g.id;

                    return (
                      <TableRow 
                        key={g.id} 
                        className={`cursor-pointer transition-colors ${isSelected ? 'bg-brand-primary/5 border-l-4 border-brand-primary' : 'hover:bg-slate-50'}`}
                        onClick={() => setSelectedGroup(g)}
                      >
                        <TableCell>
                          <p className="font-bold text-slate-900">{g.name}</p>
                          <p className="text-xs text-slate-400 font-mono mt-1">{g.id}</p>
                        </TableCell>
                        <TableCell>
                          <Badge variant="default">{membersCount} Assigned</Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <button 
                            onClick={(e) => { e.stopPropagation(); handleDeleteGroup(g.id, g.name); }}
                            className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                            title="Delete Group"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </tbody>
              </Table>
            )}
          </div>
        </Card>

        {/* Group Details & Member Management Panel */}
        <Card className="lg:col-span-1 h-[600px] flex flex-col bg-slate-50 border-none shadow-inner">
          {!selectedGroup ? (
            <div className="flex-1 flex flex-col items-center justify-center text-slate-400 p-6 text-center">
              <Users className="w-12 h-12 mb-4 opacity-20" />
              <p className="text-sm font-medium">Select a group from the list to manage its members.</p>
            </div>
          ) : (
            <>
              <CardHeader className="bg-white border-b border-slate-200">
                <CardTitle className="text-brand-primary">{selectedGroup.name}</CardTitle>
                <p className="text-xs text-slate-500 mt-1">Manage assigned employees</p>
              </CardHeader>
              
              <div className="p-4 bg-white border-b border-slate-100">
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-semibold text-slate-700 uppercase tracking-wider">Add Employee</label>
                  <div className="flex gap-2">
                    <select 
                      className="flex-1 px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-brand-primary"
                      value={userToAdd}
                      onChange={e => setUserToAdd(e.target.value)}
                    >
                      <option value="">Select user...</option>
                      {users.filter(u => !u.group_ids?.includes(selectedGroup.id)).map(u => (
                        <option key={u.id} value={u.id}>{u.full_name} ({u.email})</option>
                      ))}
                    </select>
                    <Button onClick={handleAssignUser} disabled={!userToAdd} variant="primary" className="px-3">
                      Add
                    </Button>
                  </div>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Current Members</h3>
                {getMembersInGroup(selectedGroup.id).length === 0 ? (
                  <p className="text-sm text-slate-400">No members assigned.</p>
                ) : (
                  getMembersInGroup(selectedGroup.id).map(u => (
                    <div key={u.id} className="flex items-center justify-between bg-white p-3 rounded-xl border border-slate-100 shadow-sm">
                      <div className="flex items-center gap-3">
                        <img src={u.avatar} alt={u.full_name} className="w-8 h-8 rounded-full border border-slate-200" />
                        <div>
                          <p className="text-sm font-bold text-slate-900">{u.full_name}</p>
                          <p className="text-xs text-slate-500">{u.role}</p>
                        </div>
                      </div>
                      <button 
                        onClick={() => handleRemoveUser(u.id)}
                        className="text-red-400 hover:text-red-600 text-xs font-medium px-2 py-1 hover:bg-red-50 rounded"
                      >
                        Remove
                      </button>
                    </div>
                  ))
                )}
              </div>
            </>
          )}
        </Card>

      </div>
    </DashboardLayout>
  );
}
